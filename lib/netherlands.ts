import type { VisaProfile } from "./types";

/**
 * Netherlands fixed-rules helpers (IND official amounts).
 * Amounts are the 2027 amounts, verified on the official IND page
 * https://ind.nl/en/required-amounts-income-requirements on 2 January 2027.
 * They change every 1 January — re-check before 2028 use.
 * Gross per month, EXCLUDING holiday allowance.
 */
export const NL_AMOUNTS_YEAR = 2027;
export const NL_SALARY_30_PLUS = 6168;
export const NL_SALARY_UNDER_30 = 4523;
export const NL_SALARY_REDUCED = 3241;

export type NetherlandsDerived = {
  /** Current-year (2027) monthly threshold that applies to this profile. */
  nlSalaryThreshold: number;
  nlSalaryKnown: boolean;
  nlSalaryMeetsThreshold: boolean;
  nlSponsorOk: boolean;
  nlOrientationDegreeOk: boolean;
  nlOrientationWithin3Years: boolean;
  nlOrientationEnglishOk: boolean;
  nlOrientationEligible: boolean;
  nlReducedEligible: boolean;
};

export function netherlandsSalaryThreshold(
  profile: Pick<VisaProfile, "age">,
  reducedEligible: boolean,
): number {
  if (reducedEligible) return NL_SALARY_REDUCED;
  return profile.age < 30 ? NL_SALARY_UNDER_30 : NL_SALARY_30_PLUS;
}

export function deriveNetherlands(
  profile: VisaProfile,
  currentYear: number = new Date().getFullYear(),
): NetherlandsDerived {
  const place = profile.graduationPlace;
  const degreeOk =
    (place === "netherlands" &&
      ["bachelor", "master", "phd"].includes(profile.education)) ||
    ((place === "foreign_top200" || place === "erasmus_mundus") &&
      ["master", "phd"].includes(profile.education));

  const gradYear = profile.graduationYear;
  const within3 =
    typeof gradYear === "number" &&
    Number.isFinite(gradYear) &&
    gradYear <= currentYear &&
    currentYear - gradYear <= 3;

  // Foreign-degree orientation route needs IELTS 6.0+ or an English/Dutch-taught
  // programme. Dutch/Erasmus degrees do not need that extra English proof here.
  const englishOk =
    place === "netherlands" ||
    place === "erasmus_mundus" ||
    profile.degreeEnglishTaught === true ||
    (profile.englishTest === "ielts" &&
      typeof profile.testScore === "number" &&
      profile.testScore >= 6.0);

  const orientationEligible = degreeOk && within3 && englishOk;
  // Reduced criterion case 3: meets orientation-year requirements and applies
  // within 3 years of graduation. (Cases during/after an orientation year are
  // covered by the same window in this simple checker.)
  const reducedEligible = orientationEligible;
  const threshold = netherlandsSalaryThreshold(profile, reducedEligible);
  const salary = profile.nlSalaryEurMonthly;
  const salaryKnown = typeof salary === "number" && Number.isFinite(salary);

  return {
    nlSalaryThreshold: threshold,
    nlSalaryKnown: salaryKnown,
    nlSalaryMeetsThreshold: salaryKnown && (salary as number) >= threshold,
    nlSponsorOk: profile.nlRecognisedSponsor === "yes",
    nlOrientationDegreeOk: degreeOk,
    nlOrientationWithin3Years: within3,
    nlOrientationEnglishOk: englishOk,
    nlOrientationEligible: orientationEligible,
    nlReducedEligible: reducedEligible,
  };
}
