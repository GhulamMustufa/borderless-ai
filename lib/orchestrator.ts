import { z } from "zod";
import { normalizeCountry, resolveRegionCountries } from "./countries";
import type { VisaProfile, ScoreResponse, RankedPathway, Evidence } from "./types";
import { normalizeProfile } from "./profile";
import { getPathwaysForRegion } from "./domain";
import { buildAIOrchestratorPrompt } from "./ai";
import { retrieveEvidence, EvidenceUnavailableError } from "./evidence";
import { detectConflicts } from "./validation";
import { TraceContext } from "./trace";
import { log } from "./logger";
import { generateAiText, aiModelName, hasAiProvider, AI_UNAVAILABLE_MESSAGE } from "./ai-provider";
import { evaluatePathwayForProfile, findMatchingDomainPathway, sanitizeCitationsForPathway } from "./evaluator";
import { capBlockedScore } from "./score-labels";

const eligibilityStatuses = [
  "ELIGIBLE", "LIKELY_ELIGIBLE", "CONDITIONALLY_ELIGIBLE", "BLOCKED", "INSUFFICIENT_EVIDENCE",
] as const;
const freshnessStatuses = ["VERIFIED", "STALE", "UNKNOWN"] as const;

const modelAssessmentSchema = z.object({
  summary: z.string().trim().min(1),
  pathways: z.array(z.unknown()).nonempty(),
});

const modelPathwaySchema = z.object({
  name: z.string().trim().min(1),
  country: z.string().trim().min(1),
  baseScore: z.number().finite(),
  reason: z.string().trim().min(1),
  weaknesses: z.array(z.string()),
  documents: z.array(z.string()),
  next_steps: z.array(z.string()),
  citations: z.array(z.object({ title: z.string(), url: z.string() })),
  estimated_timeline: z.string(),
  top_improvement: z.string(),
  eligibilityStatus: z.enum(eligibilityStatuses),
  source_freshness: z.enum(freshnessStatuses),
});

function parseAssessment(input: string): z.infer<typeof modelAssessmentSchema> | null {
  try {
    const parsed = modelAssessmentSchema.safeParse(JSON.parse(input));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function normalizePathwayName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export async function runVisaAssessment(profile: VisaProfile, requestId: string): Promise<{ response: ScoreResponse, trace: TraceContext, evidenceList: Evidence[] }> {
  const trace = new TraceContext(requestId);
  if (!hasAiProvider()) {
    throw new EvidenceUnavailableError(AI_UNAVAILABLE_MESSAGE, "MISSING_API_KEY");
  }

  const modelUsed = aiModelName();
  
  try {
    const normalizedProfile = normalizeProfile(profile);
    const pathways = getPathwaysForRegion(profile.targetRegion);
    
    // Phase 1: Evidence Grounding (Retrieval)
    // Pass undefined as pathwayId (NULL to match_evidence_v2) so all verified pathways in the region can be retrieved
    const evidenceList = await trace.runStep("retrieveEvidence", async () => {
      return await retrieveEvidence(profile, normalizedProfile, undefined, 12);
    });
    
    // FAIL CLOSED: Never run scoring if verified human-reviewed evidence is unavailable
    if (!evidenceList || evidenceList.length === 0) {
      log("warn", "assessment_stopped_no_verified_evidence", {
        requestId,
        targetRegion: profile.targetRegion,
      });
      throw new EvidenceUnavailableError(
        `Assessment unavailable: No certified, human-reviewed official evidence found for target region "${profile.targetRegion}". Automated scoring stopped to prevent ungrounded legal determinations.`,
        "NO_VERIFIED_EVIDENCE"
      );
    }

    trace.recordRetrieval(evidenceList.map(e => e.source_id));
    const conflicts = detectConflicts(evidenceList);
    if (conflicts.length > 0) {
      log("info", "evidence_conflicts_detected", {
        requestId,
        targetRegion: profile.targetRegion,
        conflictCount: conflicts.length,
        messages: conflicts.map((c) => c.message),
      });
    }
    
    // Phase 2: AI Synthesizer (Single Pass, Strict JSON)
    const currentPrompt = buildAIOrchestratorPrompt(normalizedProfile, pathways, evidenceList);
    let parsedAIResponse: ReturnType<typeof parseAssessment> = null;
    
    // One pass through the provider fallback chain (PR 13): Gemini ->
    // Groq -> Cloudflare -> OpenAI, each tried once. No same-provider
    // retry loop (it only burned quota on 429s) and no circuit-breaker
    // skip, so backup providers always get their chance.
    {
      const text = await trace.runStep(`synthesize_iteration`, async () => {
        {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 60_000);
          try {
            const result = await generateAiText({
              prompt: currentPrompt,
              temperature: 0.2,
              maxOutputTokens: 2400,
              signal: controller.signal,
              jsonSchemaName: "visa_analysis",
              jsonSchema: {
                  type: "object", additionalProperties: false, required: ["summary", "pathways"],
                  properties: {
                    summary: { type: "string" },
                    pathways: {
                      type: "array", items: {
                        type: "object", additionalProperties: false, required: [
                          "name", "country", "baseScore", "reason", "weaknesses", "documents", "next_steps", "citations", "estimated_timeline", "top_improvement", "eligibilityStatus", "source_freshness"
                        ], properties: {
                          name: { type: "string" }, country: { type: "string" }, baseScore: { type: "number" }, reason: { type: "string" }, weaknesses: { type: "array", items: { type: "string" } }, documents: { type: "array", items: { type: "string" } }, next_steps: { type: "array", items: { type: "string" } }, citations: { type: "array", items: { type: "object", additionalProperties: false, required: ["title", "url"], properties: { title: { type: "string" }, url: { type: "string" } } } }, estimated_timeline: { type: "string" }, top_improvement: { type: "string" }, eligibilityStatus: { type: "string", enum: [...eligibilityStatuses] }, source_freshness: { type: "string", enum: [...freshnessStatuses] }
                        }
                      }
                    }
                  }
                },
            });
            trace.recordModelInfo(result.model, result.promptTokens, result.completionTokens);
            log("info", "ai_provider_used", { requestId, provider: result.provider, model: result.model });
            return result.text;
          } finally {
            clearTimeout(timer);
          }
        }
      });

      parsedAIResponse = parseAssessment(text);
    }

    if (!parsedAIResponse) {
      log("warn", "agent_exhausted_retries", { requestId });
      throw new EvidenceUnavailableError(
        "Assessment unavailable: AI evaluation could not safely verify eligibility against official evidence.",
        "SYNTHESIS_FAILED"
      );
    }

    // Calculate profile metrics for diagnostic breakdown (never used as fallback eligibility score)
    const eduScore = profile.education === "phd" ? 28 : profile.education === "master" ? 24 : profile.education === "bachelor" ? 16 : 8;
    const expScore = profile.yearsExperience >= 8 ? 24 : profile.yearsExperience >= 5 ? 20 : profile.yearsExperience >= 3 ? 15 : profile.yearsExperience >= 1 ? 8 : 0;
    const savingsScore = profile.savingsUsd >= 50000 ? 24 : profile.savingsUsd >= 25000 ? 18 : profile.savingsUsd >= 10000 ? 12 : profile.savingsUsd >= 5000 ? 6 : 0;
    const langScore = profile.englishTest !== "none" ? 20 : 0;
    
    const profileStrength = Math.min(100, Math.round(((eduScore + expScore) / 52) * 100));
    const competitiveness = Math.min(100, Math.round(((langScore + expScore + savingsScore) / 68) * 100));

    const targetCountries = resolveRegionCountries(profile.targetRegion);
    const finalPathways = parsedAIResponse.pathways.flatMap((candidate, index): RankedPathway[] => {
      const parsed = modelPathwaySchema.safeParse(candidate);
      if (!parsed.success) {
        trace.recordValidationFailure(`Pathway ${index + 1} has invalid required fields`);
        return [];
      }

      const aiData = parsed.data;
      const country = normalizeCountry(aiData.country);
      if (!country || !targetCountries.includes(country)) {
        trace.recordValidationFailure(`Pathway ${index + 1} is outside the selected destination`);
        return [];
      }

      const domain = findMatchingDomainPathway(aiData.name, country, pathways);
      const name = normalizePathwayName(aiData.name);
      const usesRegisteredName = domain &&
        [domain.name, domain.id].some(label => normalizePathwayName(label) === name);
      const pathwayEvidence = evidenceList.filter(e => {
        if (normalizeCountry(e.country) !== country || !e.pathway || !/^https?:\/\//i.test(e.source_url)) return false;
        return normalizePathwayName(e.pathway) === name ||
          (usesRegisteredName && findMatchingDomainPathway(e.pathway, country, pathways)?.id === domain.id);
      });
      if (!pathwayEvidence.length) {
        trace.recordValidationFailure(`Pathway ${index + 1} has no matching evidence and source link`);
        return [];
      }

      const pathwayName = domain?.name ?? aiData.name;
      const detEval = evaluatePathwayForProfile({
        aiName: pathwayName,
        aiCountry: country,
        regionPathways: pathways,
        profile: normalizedProfile,
        evidenceList: pathwayEvidence,
      });

      const { citations, invalidUrls } = sanitizeCitationsForPathway(
        aiData.citations, pathwayEvidence, country, pathwayName
      );

      if (invalidUrls.length > 0) {
        trace.recordValidationFailure(
          `Stripped unverified citations for ${aiData.name}: ${invalidUrls.join(", ")}`
        );
        log("warn", "stripped_unverified_citations", {
          requestId,
          pathway: aiData.name,
          invalidUrls,
        });
      }

      const effectiveBaseScore = Math.min(100, Math.max(0, Math.round(aiData.baseScore)));
      let resolvedStatus = aiData.eligibilityStatus;

      // Trust rule: every failed hard rule means BLOCKED, with no
      // sponsorship exception. A sponsor/job blocker capped at 44 in the
      // compare view must not show 85 in the full check (one number).
      if (detEval.matchedDomain && detEval.blockingRequirements.length > 0) {
        resolvedStatus = "BLOCKED";
      }

      // Trust rule: a blocked route never shows a strong-looking score,
      // even if the AI gave it a high number.
      const cappedBaseScore = capBlockedScore(
        effectiveBaseScore,
        resolvedStatus === "BLOCKED",
      );

      return [{
        pathwayId: detEval.pathwayId,
        name: pathwayName,
        country,
        status: resolvedStatus,
        baseScore: cappedBaseScore,
        maxScore: 100,
        scoreBreakdown: {
          eligibilityFit: cappedBaseScore,
          profileStrength, 
          evidenceQuality: detEval.scoreBreakdown.evidenceQuality || 95, 
          competitiveness 
        },
        satisfiedRequirements: detEval.satisfiedRequirements,
        missingRequirements: detEval.missingRequirements,
        blockingRequirements: detEval.blockingRequirements,
        marginalImprovements: detEval.marginalImprovements,
        topWhatIfScenario: detEval.topWhatIfScenario,
        reason: aiData.reason, 
        weaknesses: aiData.weaknesses,
        documents: aiData.documents,
        next_steps: aiData.next_steps,
        citations, 
        estimated_timeline: aiData.estimated_timeline,
        top_improvement: aiData.top_improvement || detEval.marginalImprovements[0]?.actionName || "",
        source_freshness: aiData.source_freshness,
      }];
    }).sort((a: RankedPathway, b: RankedPathway) => b.baseScore - a.baseScore);

    if (!finalPathways.length) {
      throw new EvidenceUnavailableError(
        "Assessment unavailable: No complete pathway matched the reviewed evidence.",
        "SYNTHESIS_FAILED"
      );
    }

    const finalResponse: ScoreResponse = {
      // One number everywhere: overall = best route score (the headline
      // score), never a different average. Pathways are sorted best first.
      overall_score: finalPathways[0].baseScore,
      summary: finalPathways.length === parsedAIResponse.pathways.length
        ? parsedAIResponse.summary
        : "This report includes the pathways that could be matched to reviewed sources.",
      pathways: finalPathways
    };

    trace.complete("success");
    return { response: finalResponse, trace, evidenceList };

  } catch (error) {
    trace.complete("error");
    throw error;
  }
}
