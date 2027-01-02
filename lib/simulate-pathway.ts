import { PATHWAY_REGISTRY } from "./domain";
import { evaluateDomainRequirements, findMatchingDomainPathway } from "./evaluator";
import { normalizeProfile } from "./profile";
import { capBlockedScore } from "./score-labels";
import type { EligibilityStatus, RankedPathway, VisaProfile } from "./types";

/**
 * What-if sliders on the result page.
 *
 * Trust rule (P1 round 2): the sliders re-check the route's hard rules
 * under the simulated answers. While a hard rule still fails (English
 * below IELTS 6.0, age 46 for Australia, no sponsor, ...), the score
 * stays capped at 44 and the status stays BLOCKED, however high the
 * other sliders go. Fixing the failing answer with a slider (for
 * example English) uncaps it.
 */

function getProfileHeuristicScore(p: VisaProfile) {
  // Education points (0 - 28)
  let educationPts = 5;
  if (p.education === "bachelor") educationPts = 16;
  else if (p.education === "master") educationPts = 24;
  else if (p.education === "phd") educationPts = 28;

  // Work experience points (0 - 24)
  const exp = Number(p.yearsExperience) || 0;
  let expPts = 0;
  if (exp >= 8) expPts = 24;
  else if (exp >= 5) expPts = 20;
  else if (exp >= 3) expPts = 15;
  else if (exp >= 1) expPts = 8;

  // Savings points (0 - 24)
  const savings = Number(p.savingsUsd) || 0;
  let savingsPts = 0;
  if (savings >= 50000) savingsPts = 24;
  else if (savings >= 25000) savingsPts = 18;
  else if (savings >= 10000) savingsPts = 12;
  else if (savings >= 5000) savingsPts = 6;

  // Language points (0 - 24)
  let langPts = 0;
  if (p.englishTest === "ielts") {
    const score = Number(p.testScore) || 0;
    if (score >= 8) langPts = 24;
    else if (score >= 7) langPts = 18;
    else if (score >= 6) langPts = 12;
    else if (score >= 5) langPts = 6;
  } else if (p.englishTest === "toefl") {
    const score = Number(p.testScore) || 0;
    if (score >= 100) langPts = 24;
    else if (score >= 85) langPts = 18;
    else if (score >= 70) langPts = 12;
    else if (score >= 50) langPts = 6;
  }

  return {
    total: educationPts + expPts + savingsPts + langPts,
    educationPts,
    expPts,
    savingsPts,
    langPts,
  };
}

export function simulatePathway(
  pathway: RankedPathway,
  initialProfile: VisaProfile,
  simProfile: VisaProfile,
): RankedPathway {
  const isChanged =
    initialProfile.education !== simProfile.education ||
    initialProfile.yearsExperience !== simProfile.yearsExperience ||
    initialProfile.savingsUsd !== simProfile.savingsUsd ||
    initialProfile.englishTest !== simProfile.englishTest ||
    initialProfile.testScore !== simProfile.testScore;

  const originalScore =
    typeof pathway.baseScore === "number" && Number.isFinite(pathway.baseScore)
      ? pathway.baseScore
      : typeof (pathway as { score?: unknown }).score === "number" &&
          Number.isFinite((pathway as { score?: number }).score)
        ? ((pathway as { score?: number }).score as number)
        : null;

  const initialH = getProfileHeuristicScore(initialProfile);
  const simH = getProfileHeuristicScore(simProfile);
  const delta = simH.total - initialH.total;

  // Re-check hard rules under the simulated answers. Demo/stored pathway
  // ids do not always match the registry, so fall back to name + country.
  const domain =
    PATHWAY_REGISTRY.find((p) => p.id === pathway.pathwayId) ??
    findMatchingDomainPathway(pathway.name, pathway.country, PATHWAY_REGISTRY);
  const evaluation = domain
    ? evaluateDomainRequirements(domain, normalizeProfile(simProfile), [])
    : null;
  // No matching fixed-rules route: we cannot prove a blocker is fixed,
  // so keep the stored blockers (fail closed, never uncap on a guess).
  const blockingRequirements =
    evaluation?.blockingRequirements ?? pathway.blockingRequirements ?? [];
  const blocked = blockingRequirements.length > 0;

  const baselineScore = originalScore ?? initialH.total;
  const rawScore = !isChanged
    ? baselineScore
    : originalScore === null
      ? simH.total
      : originalScore + delta;
  const newBaseScore = capBlockedScore(
    Math.min(100, Math.max(0, Math.round(rawScore))),
    blocked,
  );

  // Never keep a stale stored ELIGIBLE: e.g. score 45 under a 65 route
  // threshold, or a conditional rule still missing, is not eligible —
  // even when the sliders have not moved.
  const conditionalMissing =
    evaluation?.missingRequirements.some((r) => r.type === "conditional") ??
    pathway.missingRequirements?.some((r) => r.type === "conditional") ??
    false;
  const eligibleOk =
    !blocked &&
    !conditionalMissing &&
    newBaseScore >= 70 &&
    newBaseScore >= (domain?.baseScoreThreshold ?? 0);
  let newStatus: EligibilityStatus;
  if (blocked) {
    newStatus = "BLOCKED";
  } else if (eligibleOk) {
    newStatus = "ELIGIBLE";
  } else if (
    !isChanged &&
    pathway.status &&
    pathway.status !== "ELIGIBLE" &&
    pathway.status !== "LIKELY_ELIGIBLE"
  ) {
    newStatus = pathway.status;
  } else {
    newStatus = "CONDITIONALLY_ELIGIBLE";
  }

  const profileStrength = Math.min(
    100,
    Math.max(0, Math.round(((simH.educationPts + simH.expPts) / 52) * 100)),
  );
  const competitiveness = Math.min(
    100,
    Math.max(
      0,
      Math.round(((simH.langPts + simH.expPts + simH.savingsPts) / 72) * 100),
    ),
  );

  return {
    ...pathway,
    baseScore: newBaseScore,
    status: newStatus,
    scoreBreakdown: {
      eligibilityFit: blocked && !isChanged
        ? capBlockedScore(
            pathway.scoreBreakdown?.eligibilityFit ?? newBaseScore,
            true,
          )
        : isChanged
          ? newBaseScore
          : (pathway.scoreBreakdown?.eligibilityFit ?? newBaseScore),
      profileStrength: isChanged
        ? profileStrength
        : (pathway.scoreBreakdown?.profileStrength ?? profileStrength),
      competitiveness: isChanged
        ? competitiveness
        : (pathway.scoreBreakdown?.competitiveness ?? competitiveness),
      evidenceQuality: pathway.scoreBreakdown?.evidenceQuality ?? 100,
    },
    ...(evaluation
      ? {
          satisfiedRequirements: evaluation.satisfiedRequirements,
          missingRequirements: evaluation.missingRequirements,
          blockingRequirements: evaluation.blockingRequirements,
          marginalImprovements: evaluation.marginalImprovements,
          topWhatIfScenario: evaluation.topWhatIfScenario,
        }
      : {}),
  };
}
