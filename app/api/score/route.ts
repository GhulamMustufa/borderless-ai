import { NextResponse } from "next/server";
import type { VisaProfile } from "@/lib/types";
import { profileSchema, parseOptionalTestScore } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { createRequestId, log } from "@/lib/logger";
import { runVisaAssessment } from "@/lib/orchestrator";
import { EvidenceUnavailableError } from "@/lib/evidence";
import {
  persistSubmission,
  countMonthlySubmissions,
  countGuestSubmissionsToday,
  getUserSubscription,
} from "@/lib/persistence";
import { guestCheckDecision, recordGuestCheck } from "@/lib/guest-limit";
import { profileCacheKey, getCachedResult, setCachedResult } from "@/lib/result-cache";
import { auth } from "@clerk/nextjs/server";
import { FREE_MONTHLY_LIMIT } from "@/lib/stripe";
import { hasAiProvider, aiModelName, AI_UNAVAILABLE_MESSAGE } from "@/lib/ai-provider";
import { isValidSubmissionKey } from "@/lib/idempotency";

export async function POST(req: Request) {
  const startedAt = Date.now();
  const requestId = createRequestId();
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    log("warn", "rate_limited", { requestId, ip, retryAfterMs: rate.retryAfterMs });
    return NextResponse.json(
      { error: "You've checked too fast. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)) },
      },
    );
  }

  const { userId } = await auth();
  let freeUsedBefore: number | null = null;
  let isProUser = false;

  if (userId) {
    const subscription = await getUserSubscription(userId);
    const isPro = subscription?.plan === "pro" && subscription.status === "active";
    isProUser = isPro;
    if (!isPro) {
      const used = await countMonthlySubmissions(userId);
      freeUsedBefore = used;
      if (used >= FREE_MONTHLY_LIMIT) {
        return NextResponse.json(
          {
            error: `You've used all ${FREE_MONTHLY_LIMIT} free visa checks this month. Pro is coming soon — join the waitlist from your dashboard. Your free checks reset next month.`,
            upgradeRequired: true,
            checks: { plan: "free", limit: FREE_MONTHLY_LIMIT, used, remaining: 0, period: "month" },
          },
          { status: 402 },
        );
      }
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "We could not read your answers. Please try again." }, { status: 400 });
  }

  const validation = profileSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: validation.error.issues[0]?.message ?? "Invalid request body" },
      { status: 400 },
    );
  }

  const d = validation.data;
  const profile: VisaProfile = {
    nationality: d.nationality,
    targetRegion: d.targetRegion === "sg-my" ? "malaysia" : d.targetRegion === "jp-kr" ? "south-korea" : d.targetRegion, // legacy ids
    age: Math.round(d.age),
    education: d.education,
    yearsExperience: Math.round(d.yearsExperience),
    fieldOfWork: d.fieldOfWork,
    englishTest: d.englishTest,
    testScore: parseOptionalTestScore(d.englishTest, d.testScore),
    savingsUsd: Math.round(d.savingsUsd),
    goal: d.goal,
    ...(d.hasJobOffer !== undefined ? { hasJobOffer: d.hasJobOffer } : {}),
    ...(d.targetRegion === "netherlands"
      ? {
          nlSalaryEurMonthly: d.nlSalaryEurMonthly ?? null,
          nlRecognisedSponsor: d.nlRecognisedSponsor ?? "unknown",
          graduationYear: d.graduationYear ?? null,
          graduationPlace: d.graduationPlace ?? "other",
          degreeEnglishTaught: d.degreeEnglishTaught ?? false,
        }
      : {}),
    ...(d.targetRegion === "new-zealand"
      ? {
          nzAccreditedOffer: d.nzAccreditedOffer ?? "unknown",
          nzPayNzdHourly: d.nzPayNzdHourly ?? null,
          nzSkilledWorkYears: d.nzSkilledWorkYears ?? null,
          nzQualificationPlace: d.nzQualificationPlace ?? "overseas",
          nzIqaStatus: d.nzIqaStatus ?? "unknown",
          nzRegistration: d.nzRegistration ?? false,
          nzGreenListTier1: d.nzGreenListTier1 ?? "unknown",
        }
      : {}),
    ...(d.targetRegion === "sweden"
      ? {
          seSalarySekMonthly: d.seSalarySekMonthly ?? null,
          seContractMonths: d.seContractMonths ?? null,
          seExemptOccupation: d.seExemptOccupation ?? "unknown",
          seInsuranceUnion: d.seInsuranceUnion ?? "unknown",
        }
      : {}),
    ...(d.targetRegion === "uae"
      ? { aeSalaryAedMonthly: d.aeSalaryAedMonthly ?? null, aeMohreLevel: d.aeMohreLevel ?? "unknown", aeAlreadyInUae: d.aeAlreadyInUae ?? "no" }
      : {}),
    ...(d.targetRegion === "spain"
      ? { esSalaryEurYearly: d.esSalaryEurYearly ?? null, esContractMonths: d.esContractMonths ?? null, esGraduationYear: d.esGraduationYear ?? null, esHardToFillListed: d.esHardToFillListed ?? "unknown", esRemoteWork: d.esRemoteWork ?? "no", esRemoteIncomeEurMonthly: d.esRemoteIncomeEurMonthly ?? null, esRemoteMonths: d.esRemoteMonths ?? null, esSpanishClientsShare: d.esSpanishClientsShare ?? "none", esFamilyCount: d.esFamilyCount ?? 0 }
      : {}),
    ...(d.targetRegion === "singapore"
      ? { sgSalarySgdMonthly: d.sgSalarySgdMonthly ?? null, sgFinancialSector: d.sgFinancialSector ?? "unknown", sgDegreeTier: d.sgDegreeTier ?? "unknown", sgShortageOccupation: d.sgShortageOccupation ?? "unknown" }
      : {}),
    ...((d.targetRegion === "malaysia" || d.targetRegion === "sg-my")
      ? { mySalaryRmMonthly: d.mySalaryRmMonthly ?? null, myManufacturing: d.myManufacturing ?? "unknown", myQualification: d.myQualification ?? "unknown", myRemoteIncomeUsdYearly: d.myRemoteIncomeUsdYearly ?? null, myRemoteTech: d.myRemoteTech ?? "unknown", myForeignEmployer: d.myForeignEmployer ?? "unknown", myRemoteContract3Months: d.myRemoteContract3Months ?? "unknown", myEpYears: d.myEpYears ?? null, myTax2Years: d.myTax2Years ?? "unknown" }
      : {}),
    ...((d.targetRegion === "south-korea" || d.targetRegion === "jp-kr")
      ? { krSalaryKrwYearly: d.krSalaryKrwYearly ?? null, krE7Type: d.krE7Type ?? "unknown", krJobListed: d.krJobListed ?? "unknown", krDegreeRelated: d.krDegreeRelated ?? "unknown", krDegreeStem: d.krDegreeStem ?? "unknown", krRelatedExpYears: d.krRelatedExpYears ?? null, krTopik: d.krTopik ?? "none", krInKorea: d.krInKorea ?? "no", krYearsInKorea: d.krYearsInKorea ?? null, krLastYearIncomeKrw: d.krLastYearIncomeKrw ?? null }
      : {}),
    ...(d.targetRegion === "portugal"
      ? { ptSalaryEurMonthly: d.ptSalaryEurMonthly ?? null, ptContractMonths: d.ptContractMonths ?? null, ptTechVisaCertified: d.ptTechVisaCertified ?? "unknown", ptRemoteWork: d.ptRemoteWork ?? "no", ptRemoteIncomeEurMonthly: d.ptRemoteIncomeEurMonthly ?? null, ptRemoteForeign: d.ptRemoteForeign ?? "unknown", ptFamilyCount: d.ptFamilyCount ?? null, ptPortugueseLevel: d.ptPortugueseLevel ?? "none" }
      : {}),
    ...(d.targetRegion === "japan"
      ? { jpSalaryJpyYearly: d.jpSalaryJpyYearly ?? null, jpJobType: d.jpJobType ?? "other", jpDegreeRelated: d.jpDegreeRelated ?? "no", jpRelatedExpYears: d.jpRelatedExpYears ?? null, jpJlpt: d.jpJlpt ?? "none", jpJapaneseDegree: d.jpJapaneseDegree ?? "no", jpListedUniversity: d.jpListedUniversity ?? "unknown", jpMba: d.jpMba ?? "no" }
      : {}),
    ...(d.targetRegion === "ireland"
      ? {
          ieSalaryEurYearly: d.ieSalaryEurYearly ?? null,
          ieCriticalSkillsListed: d.ieCriticalSkillsListed ?? "unknown",
          ieDegreeRelated: d.ieDegreeRelated ?? "no",
          ieGraduationYear: d.ieGraduationYear ?? null,
          ieGraduationPlace: d.ieGraduationPlace ?? "other",
          ieContractLength: d.ieContractLength ?? "unknown",
          ieCareAgriRole: d.ieCareAgriRole ?? "unknown",
        }
      : {}),
  };

  const promptVersion = "visa-prompt-v8-validated";
  const modelUsed = aiModelName();
  const deviceId = req.headers.get("x-device-id")?.slice(0, 64) || null;

  // Same answers + country within 24h: saved result, no AI call, no cost,
  // and it does not use up a guest check.
  const cacheKey = profileCacheKey(profile);
  const cached = getCachedResult(cacheKey);
  if (cached) {
    try {
      await persistSubmission({
        requestId: isValidSubmissionKey(d.submissionKey) ? d.submissionKey : requestId,
        ip,
        userId: userId ?? null,
        promptVersion,
        model: modelUsed,
        profile,
        sources: cached.sourceIds,
        result: {
          overall_score: cached.response.overall_score,
          summary: cached.response.summary,
          pathways: cached.response.pathways.map((p) => ({
            pathwayId: p.pathwayId,
            name: p.name,
            country: p.country,
            score: p.baseScore,
            baseScore: p.baseScore,
            status: p.status,
            scoreBreakdown: p.scoreBreakdown,
            satisfiedRequirements: p.satisfiedRequirements,
            missingRequirements: p.missingRequirements,
            blockingRequirements: p.blockingRequirements,
            marginalImprovements: p.marginalImprovements,
            reason: p.reason,
            weaknesses: p.weaknesses,
            documents: p.documents,
            next_steps: p.next_steps,
            citations: p.citations,
            estimated_timeline: p.estimated_timeline,
            top_improvement: p.top_improvement,
            source_freshness: p.source_freshness,
          })),
        },
        latencyMs: Date.now() - startedAt,
      });
    } catch (err) {
      log("warn", "score_persist_failed", { requestId, ip, promptVersion, modelUsed, details: String(err) });
    }
    log("info", "score_cache_hit", { requestId, latencyMs: Date.now() - startedAt });
    const cacheChecks = userId
      ? isProUser
        ? { plan: "pro", limit: null, used: 0, remaining: null, period: null }
        : { plan: "free", limit: FREE_MONTHLY_LIMIT, used: freeUsedBefore ?? 0, remaining: Math.max(0, FREE_MONTHLY_LIMIT - (freeUsedBefore ?? 0)), period: "month" }
      : (() => { const d = guestCheckDecision({ userId, ip, deviceId, dbCountToday: 0 }); return { plan: "guest", limit: d.limit, used: d.used, remaining: d.remaining, period: "day" }; })();
    return NextResponse.json({ ...cached.response, checks: cacheChecks });
  }

  // Guest limit: 3 full checks/day. Signed-in free is 10/month.
  // Failed checks never record, so they do not count.
  if (!userId) {
    const dbCountToday = deviceId ? 0 : await countGuestSubmissionsToday(ip);
    const decision = guestCheckDecision({ userId, ip, deviceId, dbCountToday });
    if (!decision.allowed) {
      return NextResponse.json(
        { error: decision.message, guestLimitReached: true, checks: { plan: "guest", limit: decision.limit, used: decision.used, remaining: decision.remaining, period: "day" } },
        { status: 429 },
      );
    }
  }

  if (!hasAiProvider()) {
    return NextResponse.json({ error: AI_UNAVAILABLE_MESSAGE }, { status: 503 });
  }

  try {
    const { response, evidenceList } = await runVisaAssessment(profile, requestId);
    const guestAfter = recordGuestCheck({ userId, ip, deviceId });
    setCachedResult(cacheKey, {
      response,
      sourceIds: evidenceList.map((e) => e.source_id),
    });

    try {
      await persistSubmission({
        // Retry-safe: same answers today reuse the key, history saves once.
        requestId: isValidSubmissionKey(d.submissionKey) ? d.submissionKey : requestId,
        ip,
        userId: userId ?? null,
        promptVersion,
        model: modelUsed,
        profile,
        sources: evidenceList.map(e => e.source_id),
        result: {
          overall_score: response.overall_score,
          summary: response.summary,
          pathways: response.pathways.map(p => ({
            pathwayId: p.pathwayId,
            name: p.name,
            country: p.country,
            score: p.baseScore,
            baseScore: p.baseScore,
            status: p.status,
            scoreBreakdown: p.scoreBreakdown,
            satisfiedRequirements: p.satisfiedRequirements,
            missingRequirements: p.missingRequirements,
            blockingRequirements: p.blockingRequirements,
            marginalImprovements: p.marginalImprovements,
            reason: p.reason,
            weaknesses: p.weaknesses,
            documents: p.documents,
            next_steps: p.next_steps,
            citations: p.citations,
            estimated_timeline: p.estimated_timeline,
            top_improvement: p.top_improvement,
            source_freshness: p.source_freshness,
          })),
        },
        latencyMs: Date.now() - startedAt,
      });
    } catch (err) {
      log("warn", "score_persist_failed", { requestId, ip, promptVersion, modelUsed, details: String(err) });
    }

    log("info", "score_request_completed", { requestId, ip, modelUsed, promptVersion, latencyMs: Date.now() - startedAt });
    const checks = userId
      ? isProUser
        ? { plan: "pro", limit: null, used: 0, remaining: null, period: null }
        : { plan: "free", limit: FREE_MONTHLY_LIMIT, used: (freeUsedBefore ?? 0) + 1, remaining: Math.max(0, FREE_MONTHLY_LIMIT - ((freeUsedBefore ?? 0) + 1)), period: "month" }
      : { plan: "guest", limit: guestAfter.limit, used: guestAfter.used, remaining: guestAfter.remaining, period: "day" };
    return NextResponse.json({ ...response, checks });

  } catch (error) {
    if (error instanceof EvidenceUnavailableError) {
      log("warn", "score_request_evidence_unavailable", {
        requestId,
        ip,
        code: error.code,
        message: error.message,
      });
      const unavailableRegion = error.code === "UNSUPPORTED_COUNTRY" || error.code === "NO_VERIFIED_EVIDENCE";
      const message = unavailableRegion
        ? "Live scoring isn't ready for this country yet. We need reviewed official rules before we can assess it."
        : "We couldn't prepare a report from the available sources. Please try again later.";
      return NextResponse.json({ error: message, code: error.code }, { status: 503 });
    }
    log("error", "score_request_pipeline_failure", { requestId, ip, error: (error as Error).message });
    return NextResponse.json({ error: "Something went wrong while checking your visa options. Please try again." }, { status: 500 });
  }
}
