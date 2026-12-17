import { COUNTRY_PAGES } from "./country-pages";
import { getPathwaysForRegion } from "./domain";
import { evaluateDomainRequirements } from "./evaluator";
import { normalizeProfile } from "./profile";
import type { TargetRegion, VisaProfile } from "./types";

/**
 * Compare-my-best-countries, honest by design.
 *
 * The full check score comes from one AI assessment per country, grounded in
 * reviewed evidence. Running that for all 5 live countries would mean 4 extra
 * paid AI calls (plus evidence lookups) for every compare tap.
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
  /** Fixed-rules fit 0-100. Not the full-check Strength score. */
  basicFit: number;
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
    const best = evaluated[0];
    const { result } = best;

    const blocker =
      result.blockingRequirements[0]?.description ??
      result.missingRequirements.find((r) => r.type === "conditional")?.description ??
      null;
    const nextStep =
      result.marginalImprovements[0]?.actionName ??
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
        basicFit: result.deterministicScore,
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
      b.basicFit - a.basicFit ||
      b.rulesTotal - a.rulesTotal ||
      a.country.localeCompare(b.country),
  );
  cards.forEach((card, index) => {
    card.rank = index + 1;
  });
  return cards;
}
