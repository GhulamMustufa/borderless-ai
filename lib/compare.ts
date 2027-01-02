import { COUNTRY_PAGES } from "./country-pages";
import { getPathwaysForRegion } from "./domain";
import { evaluateDomainRequirements } from "./evaluator";
import { normalizeProfile } from "./profile";
import type { TargetRegion, VisaProfile } from "./types";

/**
 * Compare-my-best-countries, honest by design.
 *
 * The full check score comes from one AI assessment per country, grounded in
 * reviewed evidence. Running that for all 16 live countries would mean 15 extra
 * paid AI calls (plus evidence lookups) for every compare tap (16 live countries).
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
  /** False when basic fit is below the route's own threshold (e.g. AU 65, Canada 67). */
  meetsThreshold: boolean;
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
      // New Zealand offer/pay answers only exist if New Zealand was checked.
      ...(region !== profile.targetRegion
        ? {
            nzAccreditedOffer: "unknown" as const,
            nzPayNzdHourly: null,
            nzGreenListTier1: "unknown" as const,
          }
        : {}),
      // Sweden offer/salary answers only exist if Sweden was checked.
      ...(region !== profile.targetRegion
        ? {
            seSalarySekMonthly: null,
            seContractMonths: null,
            seExemptOccupation: "unknown" as const,
            seInsuranceUnion: "unknown" as const,
          }
        : {}),
      ...(region !== profile.targetRegion
        ? { aeSalaryAedMonthly: null, aeMohreLevel: "unknown" as const, aeAlreadyInUae: "no" as const }
        : {}),
      ...(region !== profile.targetRegion
        ? { esSalaryEurYearly: null, esContractMonths: null, esHardToFillListed: "unknown" as const, esRemoteWork: "no" as const, esRemoteIncomeEurMonthly: null, esRemoteMonths: null }
        : {}),
      ...(region !== profile.targetRegion
        ? { sgSalarySgdMonthly: null, sgFinancialSector: "unknown" as const, sgDegreeTier: "unknown" as const, sgShortageOccupation: "unknown" as const }
        : {}),
      ...(region !== profile.targetRegion
        ? { mySalaryRmMonthly: null, myManufacturing: "unknown" as const, myQualification: "unknown" as const, myRemoteIncomeUsdYearly: null, myRemoteTech: "unknown" as const, myForeignEmployer: "unknown" as const, myRemoteContract3Months: "unknown" as const, myEpYears: null, myTax2Years: "unknown" as const }
        : {}),
      ...(region !== profile.targetRegion
        ? { krSalaryKrwYearly: null, krE7Type: "unknown" as const, krJobListed: "unknown" as const, krDegreeRelated: "unknown" as const, krDegreeStem: "unknown" as const, krRelatedExpYears: null, krTopik: "none" as const, krInKorea: "no" as const, krYearsInKorea: null, krLastYearIncomeKrw: null }
        : {}),
      ...(region !== profile.targetRegion
        ? { ptSalaryEurMonthly: null, ptContractMonths: null, ptTechVisaCertified: "unknown" as const, ptRemoteWork: "no" as const, ptRemoteIncomeEurMonthly: null, ptRemoteForeign: "unknown" as const, ptFamilyCount: null, ptPortugueseLevel: "none" as const }
        : {}),
      ...(region !== profile.targetRegion
        ? { jpSalaryJpyYearly: null, jpJobType: "other" as const, jpDegreeRelated: "no" as const, jpRelatedExpYears: null, jpJlpt: "none" as const, jpJapaneseDegree: "no" as const, jpListedUniversity: "unknown" as const, jpMba: "no" as const }
        : {}),
      // Ireland offer/salary answers only exist if Ireland was checked.
      ...(region !== profile.targetRegion
        ? {
            ieSalaryEurYearly: null,
            ieCriticalSkillsListed: "unknown" as const,
            ieContractLength: "unknown" as const,
            ieCareAgriRole: "unknown" as const,
          }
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

    // Netherlands main route is salary-gated. Without a salary answer we must
    // not fake a pass or a fail — say what is needed instead of a number.
    const nlSalaryUnknown =
      region === "netherlands" &&
      best.pathway.id === "nl-highly-skilled-migrant" &&
      (adjusted.nlSalaryEurMonthly == null ||
        !Number.isFinite(adjusted.nlSalaryEurMonthly));
    // New Zealand routes are job-offer-first. Without NZ offer/pay answers
    // we must not fake a pass or a fail — say what is needed instead.
    const nzOfferUnknown =
      region === "new-zealand" &&
      (adjusted.nzAccreditedOffer !== "yes" ||
        adjusted.nzPayNzdHourly == null ||
        !Number.isFinite(adjusted.nzPayNzdHourly));
    if (nzOfferUnknown) {
      const smc = evaluated.find((e) => e.pathway.id === "nz-smc-points");
      if (smc) best = smc;
    }
    // Ireland routes are job-offer-first. Without Ireland offer/salary
    // answers we must not fake a pass or a fail — say what is needed.
    const ieOfferUnknown =
      region === "ireland" &&
      (profile.targetRegion !== "ireland" ||
        !adjusted.hasJobOffer ||
        adjusted.ieSalaryEurYearly == null ||
        !Number.isFinite(adjusted.ieSalaryEurYearly));
    if (ieOfferUnknown) {
      const csep = evaluated.find((e) => e.pathway.id === "ie-critical-skills");
      if (csep) best = csep;
    }
    // Sweden routes are job-offer-first. Without Sweden offer/salary
    // answers we must not fake a pass or a fail — say what is needed.
    const seOfferUnknown =
      region === "sweden" &&
      (profile.targetRegion !== "sweden" ||
        !adjusted.hasJobOffer ||
        adjusted.seSalarySekMonthly == null ||
        !Number.isFinite(adjusted.seSalarySekMonthly));
    if (seOfferUnknown) {
      const wp = evaluated.find((e) => e.pathway.id === "se-work-permit");
      if (wp) best = wp;
    }
    const aeOfferUnknown =
      region === "uae" &&
      (profile.targetRegion !== "uae" || !adjusted.hasJobOffer ||
        adjusted.aeSalaryAedMonthly == null || !Number.isFinite(adjusted.aeSalaryAedMonthly));
    if (aeOfferUnknown) {
      const green = evaluated.find((e) => e.pathway.id === "ae-green-skilled");
      if (green) best = green;
    }
    const esUnknown =
      region === "spain" &&
      (profile.targetRegion !== "spain" ||
        ((!adjusted.hasJobOffer || adjusted.esSalaryEurYearly == null) &&
          (adjusted.esRemoteWork !== "yes" || adjusted.esRemoteIncomeEurMonthly == null)));
    if (esUnknown) {
      const blue = evaluated.find((e) => e.pathway.id === "es-eu-blue-card");
      if (blue) best = blue;
    }
    const jpNoOffer = region === "japan" && (profile.targetRegion !== "japan" || !adjusted.hasJobOffer);
    const jpNoSalary = region === "japan" && !jpNoOffer && adjusted.jpSalaryJpyYearly == null;
    if (jpNoOffer || jpNoSalary) {
      const eng = evaluated.find((e) => e.pathway.id === "jp-engineer");
      if (eng) best = eng;
    }
    const sgUnknown =
      region === "singapore" &&
      (profile.targetRegion !== "singapore" || !adjusted.hasJobOffer ||
        adjusted.sgSalarySgdMonthly == null || !Number.isFinite(adjusted.sgSalarySgdMonthly));
    if (sgUnknown) {
      const ep = evaluated.find((e) => e.pathway.id === "sg-employment-pass");
      if (ep) best = ep;
    }
    const myUnknown =
      region === "malaysia" &&
      (profile.targetRegion !== "malaysia" ||
        ((!adjusted.hasJobOffer || adjusted.mySalaryRmMonthly == null) &&
          adjusted.myRemoteIncomeUsdYearly == null));
    if (myUnknown) {
      const ep = evaluated.find((e) => e.pathway.id === "my-employment-pass");
      if (ep) best = ep;
    }
    const krUnknown =
      region === "south-korea" &&
      (profile.targetRegion !== "south-korea" || !adjusted.hasJobOffer ||
        adjusted.krSalaryKrwYearly == null || !Number.isFinite(adjusted.krSalaryKrwYearly));
    if (krUnknown) {
      const e7 = evaluated.find((e) => e.pathway.id === "kr-e7");
      if (e7) best = e7;
    }
    const ptUnknown =
      region === "portugal" &&
      (profile.targetRegion !== "portugal" ||
        ((!adjusted.hasJobOffer || adjusted.ptSalaryEurMonthly == null) &&
          adjusted.ptRemoteIncomeEurMonthly == null));
    if (ptUnknown) {
      const d1 = evaluated.find((e) => e.pathway.id === "pt-d1");
      if (d1) best = d1;
    }
    const needsInfo = nlSalaryUnknown
      ? "Salary needed: the Netherlands score depends on the offered salary (2027 minimum \u20ac6,168/month age 30+, \u20ac4,523 under 30, without holiday allowance). Run the Netherlands check with a salary to judge it fairly."
      : nzOfferUnknown
        ? "Needs a New Zealand job offer and pay: every New Zealand route needs an offer from a company approved by Immigration NZ, paid at least NZD $35/hour (2026 minimum pay). Run the New Zealand check with your offer details to judge it fairly."
        : ieOfferUnknown
          ? "Quick compare score: needs an Ireland job offer and salary. Both Ireland routes need an Irish employer offer first (2026 salary bands from \u20ac36,605/year). Run the Ireland check with your offer details to judge it fairly."
          : seOfferUnknown
            ? "Quick compare score: needs a Sweden job offer and salary. Both Sweden routes need a Swedish employer offer first (2026 salary gate SEK 34,470/month). Run the Sweden check with your offer details to judge it fairly."
            : aeOfferUnknown
              ? "UAE needs your job offer + salary to check — no score yet. Job-first country, no PR. Green Visa needs AED 15,000/month. Run the UAE check with your offer details."
              : esUnknown
                ? "Spain needs a Spanish job offer + yearly salary, or foreign remote income — no score yet. Blue Card \u20ac41,356.36/year (2026), teleworker \u20ac2,442/month. Run the Spain check with your details."
                : jpNoOffer
                  ? "Japan needs a Japanese job offer first — no score yet"
                  : jpNoSalary
                    ? "Japan needs your Japan salary in \u00a5 per year to score HSP points — no score yet. Run the Japan check with your offer salary."
                    : sgUnknown
                        ? "Singapore needs a Singapore job offer and offered salary in S$ per month \u2014 no score yet. EP floor rises with age (from 1 Jan 2027 S$6,000 at 23 or below to S$11,500 at 45+). PR: discretionary, no promise. Run the Singapore check with your offer details."
                        : krUnknown
                          ? "South Korea needs a job offer in Korea and yearly pay in won (KRW) \u2014 no score yet. 2026 floor: E-7-1 KRW 31,120,000/year, E-7-2/E-7-3 KRW 25,890,000/year; floors expire 31 Dec 2026, review Jan 2027, some jobs have their own pay rule. Job must be on the E-7 list. F-2-7 is a step-up inside Korea only. Run the South Korea check with your offer details."
                          : ptUnknown
                          ? "Portugal needs a Portugal job offer and salary, or remote income of \u20ac3,880/month \u2014 no score yet. D1 from \u20ac970/month, D3 from \u20ac1,666.17/month amber needs consulate check. Job-seeker visa is suspended. Run the Portugal check with your details."
                          : myUnknown
                          ? "Malaysia needs a Malaysian job offer + basic salary in RM per month, or remote income in USD per year \u2014 no score yet. EP lowest band RM5,000/month basic (RM7,000 manufacturing) from 1 Jun 2026. DE Rantau from 1 Dec 2026: USD36,000/year tech, USD60,000/year non-tech, foreign employer/clients only. No automatic PR. RP-T 10-year pass is not PR. Run the Malaysia check with your details."
                          : undefined;
    const { result } = best;

    const blocker = needsInfo
      ? needsInfo
      : result.blockingRequirements[0]?.description ??
      result.missingRequirements.find((r) => r.type === "conditional")?.description ??
      null;
    const nextStep = nlSalaryUnknown
      ? "Run the Netherlands check and enter the offered salary (without holiday allowance)."
      : nzOfferUnknown
        ? "Run the New Zealand check and enter your accredited-employer offer and hourly pay in NZD."
        : ieOfferUnknown
          ? "Run the Ireland check and enter your Irish job offer and salary in euros per year."
          : seOfferUnknown
            ? "Run the Sweden check and enter your Swedish job offer and salary in SEK per month."
            : aeOfferUnknown
              ? "Run the UAE check and enter your UAE job offer and salary in AED per month."
              : esUnknown
                ? "Run the Spain check and enter your Spanish offer salary per year, or remote income per month."
                : jpNoOffer || jpNoSalary
                  ? "Run the Japan check with a Japanese job offer and salary in yen per year."
                  : sgUnknown
                    ? "Run the Singapore check with a Singapore job offer and salary in S$ per month."
                    : krUnknown
                      ? "Run the South Korea check with a Korean job offer and yearly pay in KRW."
                      : ptUnknown
                      ? "Run the Portugal check with a Portuguese offer salary, or remote income in euros per month."
                      : myUnknown
                      ? "Run the Malaysia check with a Malaysian offer salary in RM per month, or remote income in USD per year."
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
        // A blocked or unknown-fit route never "meets threshold",
        // even when the route has no threshold of its own.
        meetsThreshold:
          !needsInfo &&
          result.blockingRequirements.length === 0 &&
          result.deterministicScore >= (best.pathway.baseScoreThreshold ?? 0),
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
      (a.needsInfo ? 1 : 0) - (b.needsInfo ? 1 : 0) ||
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
