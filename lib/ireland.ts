import type { VisaProfile } from "./types";

/**
 * Ireland fixed-rules helpers (official DETE / ISD rules, researched
 * 18 Dec 2026). Salary bands from 1 March 2026, before tax, bonuses not
 * counted. Bands are indexed yearly — re-check enterprise.gov.ie and
 * re-seed evidence before Jan 2027 use.
 *
 * Note: DETE's Critical Skills page says EUR 40,904 / 36,848, while its
 * minimum-annual-remuneration summary table shows EUR 40,909 / 36,849.
 * We use the permit-page figures and tell users within a few euro to
 * confirm on the official page.
 *
 * We never guess Critical Skills list status from a job title — the user
 * answers yes / no / don't know, and don't-know never passes CSEP.
 * No English test, age limit, or savings rule is scored for Ireland.
 */
export const IE_CSEP_LISTED_EUR = 40904;
export const IE_CSEP_RECENT_GRAD_EUR = 36848;
export const IE_CSEP_HIGH_SALARY_EUR = 68911; // must be OVER this
export const IE_GEP_EUR = 36605;
export const IE_GEP_IRISH_RECENT_GRAD_EUR = 34009;
export const IE_GEP_CARE_AGRI_EUR = 32691;
export const IE_BANDS_FROM = "1 March 2026";

export type IrelandDerived = {
  ieOfferOk: boolean;
  ieSalaryKnown: boolean;
  ieContract2Plus: boolean;
  ieRecentGrad: boolean;
  ieIrishRecentGrad: boolean;
  ieCsepThreshold: number;
  ieCsepOk: boolean;
  ieCsepNeedsListCheck: boolean;
  ieCsepSalaryGap: number;
  ieGepThreshold: number;
  ieGepOk: boolean;
  ieGepSalaryGap: number;
};

export function deriveIreland(
  profile: VisaProfile,
  currentYear: number = new Date().getFullYear(),
): IrelandDerived {
  const salary = profile.ieSalaryEurYearly;
  const salaryKnown = typeof salary === "number" && Number.isFinite(salary);
  const pay = salaryKnown ? (salary as number) : 0;
  const offerOk = Boolean(profile.hasJobOffer);
  const contract2Plus = profile.ieContractLength === "2_plus";
  const hasDegree = ["bachelor", "master", "phd"].includes(profile.education);
  const degreeRelated = hasDegree && profile.ieDegreeRelated === "yes";

  const gradYear = profile.ieGraduationYear;
  // Form asks graduation year only, so "within 12 months" is by year:
  // this year or last year. Page/result tell users to check exact dates.
  const recentGrad =
    degreeRelated &&
    typeof gradYear === "number" &&
    Number.isFinite(gradYear) &&
    gradYear <= currentYear &&
    currentYear - gradYear <= 1;
  const irishRecentGrad = recentGrad && profile.ieGraduationPlace === "ireland";

  const listed = profile.ieCriticalSkillsListed ?? "unknown";
  const csepThreshold = recentGrad ? IE_CSEP_RECENT_GRAD_EUR : IE_CSEP_LISTED_EUR;
  const csepListedOk =
    listed === "yes" && degreeRelated && salaryKnown && pay >= csepThreshold;
  const csepHighOk =
    listed === "no" &&
    salaryKnown &&
    pay > IE_CSEP_HIGH_SALARY_EUR &&
    profile.yearsExperience >= 1;
  const csepOk = offerOk && contract2Plus && (csepListedOk || csepHighOk);

  // Care/agri band only counts when the user confirmed one of the named
  // roles; the form only asks that question inside this salary band.
  const careAgriOk =
    profile.ieCareAgriRole === "yes" && salaryKnown && pay >= IE_GEP_CARE_AGRI_EUR;
  const gepThreshold = irishRecentGrad
    ? IE_GEP_IRISH_RECENT_GRAD_EUR
    : careAgriOk
      ? IE_GEP_CARE_AGRI_EUR
      : IE_GEP_EUR;
  const gepOk = offerOk && salaryKnown && pay >= gepThreshold;

  return {
    ieOfferOk: offerOk,
    ieSalaryKnown: salaryKnown,
    ieContract2Plus: contract2Plus,
    ieRecentGrad: recentGrad,
    ieIrishRecentGrad: irishRecentGrad,
    ieCsepThreshold: csepThreshold,
    ieCsepOk: csepOk,
    ieCsepNeedsListCheck: listed === "unknown",
    ieCsepSalaryGap: salaryKnown ? Math.max(0, csepThreshold - pay) : csepThreshold,
    ieGepThreshold: gepThreshold,
    ieGepOk: gepOk,
    ieGepSalaryGap: salaryKnown ? Math.max(0, gepThreshold - pay) : gepThreshold,
  };
}
