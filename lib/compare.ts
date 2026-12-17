import { COUNTRY_PAGES } from "./country-pages";
import { getPathwaysForRegion } from "./domain";
import { evaluateDomainRequirements } from "./evaluator";
import { normalizeProfile } from "./profile";
import type { TargetRegion, VisaProfile } from "./types";

/**
 * Compare-my-best-countries, honest by design.
 *
 * The full check score comes from one AI assessment per country, grounded in
 * reviewed evidence. Running that for all 6 live countries would mean 5 extra
 * paid AI calls (plus evidence lookups) for every compare tap (6 live countries).
 *
 * Instead this reuses the checker's own fixed-rules engine
 * (evaluateDomainRequirements over data/pathways.json) in the browser:
 * instant, no extra AI cost, no extra saved profiles, nothing sent anywhere.
 * The number is therefore labelled "basic fit", never "Strength", and the UI
 * says plainly that a full check can give a different score.
 *
 * A job offer only counts for the country the user actually checked — an
 * offer in one country is not an offer in another.
 */
export type CompareCard = {
  rank: number;
  region: TargetRegion;
  country: string;
  flag: string;
  countryPageSlug: string;
  pathwayName: string;
  /** Fixed-rules fit 0-100, or null when a key answer is unknown (Netherlands salary).
      Not the full-check Strength score. */
  basicFit: number | null;
  /** Set when we cannot judge fairly yet, e.g. Netherlands salary not given. */
  needsInfo?: string;
  rulesMet: number;
  rulesTotal: number;
  blockerCount: number;
  /** Biggest blocker in plain words, or null when no basic blocker was found. */
  blocker: string | null;
  nextStep: string;
  metRules: string[];
  missingRules: string[];
  isCurrent: boolean;
};

export function compareCountries(profile: VisaProfile): CompareCard[] {
  const cards = COUNTRY_PAGES.flatMap((page) => {
    const region = page.regionParam as TargetRegion;
    const pathways = getPathwaysForRegion(region);
    if (pathways.length === 0) return [];

    const adjusted: VisaProfile = {
      ...profile,
      targetRegion: region,
      hasJobOffer: region === profile.targetRegion ? profile.hasJobOffer : false,
      // Netherlands salary/sponsor answers only exist if Netherlands was checked.
      ...(region !== profile.targetRegion
        ? { nlSalaryEurMonthly: null, nlRecognisedSponsor: "unknown" as const }
        : {}),
    };
    const normalized = normalizeProfile(adjusted);

    const evaluated = pathways
      .map((pathway) => ({
        pathway,
        result: evaluateDomainRequirements(pathway, normalized, []),
      }))
      .sort(
        (a, b) =>
          a.result.blockingRequirements.length - b.result.blockingRequirements.length ||
          b.result.deterministicScore - a.result.deterministicScore,
      );
    let best = evaluated[0];
    // Netherlands: without a salary answer the Highly Skilled Migrant route is
    // unknown, not failed. Unless Orientation Year fully fits, show that route
    // as "needs salary" instead of a weaker orientation card.
    if (
      region === "netherlands" &&
      (adjusted.nlSalaryEurMonthly == null ||
        !Number.isFinite(adjusted.nlSalaryEurMonthly))
    ) {
      const orientation = evaluated.find(
        (e) => e.pathway.id === "nl-orientation-year",
      );
      const hsm = evaluated.find(
        (e) => e.pathway.id === "nl-highly-skilled-migrant",
      );
      if (hsm && orientation && orientation.result.blockingRequirements.length > 0) {
        best = hsm;
      }
    }
    const { result } = best;

    // Netherlands main route is salary-gated. Without a salary answer we must
    // not fake a pass or a fail — say what is needed instead of a number.
    const nlSalaryUnknown =
      region === "netherlands" &&
      best.pathway.id === "nl-highly-skilled-migrant" &&
      (adjusted.nlSalaryEurMonthly == null ||
        !Number.isFinite(adjusted.nlSalaryEurMonthly));
    const needsInfo = nlSalaryUnknown
      ? "Salary needed: the Netherlands score depends on the offered salary (2026 minimum \u20ac5,942/month age 30+, \u20ac4,357 under 30, without holiday allowance). Run the Netherlands check with a salary to judge it fairly."
      : undefined;

    const blocker = needsInfo
      ? needsInfo
      : result.blockingRequirements[0]?.description ??
      result.missingRequirements.find((r) => r.type === "conditional")?.description ??
      null;
    const nextStep = needsInfo
      ? "Run the Netherlands check and enter the offered salary (without holiday allowance)."
      : result.marginalImprovements[0]?.actionName ??
      (blocker
        ? "Run the full check for this country to see the exact next step."
        : "Run the full check for this country for your real score and plan.");

    return [
      {
        rank: 0,
        region,
        country: page.country,
        flag: page.flag,
        countryPageSlug: page.slug,
        pathwayName: best.pathway.name,
        basicFit: needsInfo ? null : result.deterministicScore,
        needsInfo,
        rulesMet: result.satisfiedRequirements.length,
        rulesTotal: best.pathway.requirements.length,
        blockerCount: result.blockingRequirements.length,
        blocker,
        nextStep,
        metRules: result.satisfiedRequirements.map((r) => r.description),
        missingRules: result.missingRequirements.map((r) => r.description),
        isCurrent: region === profile.targetRegion,
      } satisfies CompareCard,
    ];
  });

  cards.sort(
    (a, b) =>
      a.blockerCount - b.blockerCount ||
      (b.basicFit ?? -1) - (a.basicFit ?? -1) ||
      b.rulesTotal - a.rulesTotal ||
      a.country.localeCompare(b.country),
  );
  cards.forEach((card, index) => {
    card.rank = index + 1;
  });
  return cards;
}
