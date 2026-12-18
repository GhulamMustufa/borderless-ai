import type { VisaProfile } from "./types";

/**
 * Sweden fixed-rules helpers (official Migrationsverket rules, researched
 * 18 Dec 2026). Work-permit salary gate from 1 Jun 2026: 90% of Swedish
 * median salary = SEK 34,470/month (median SEK 38,300, updated 16 Jun
 * 2026). Exempt occupations/groups: 75% = SEK 28,725/month. Median
 * resets every June — re-check Migrationsverket and re-seed Jun 2027.
 * EU Blue Card: SEK 53,625/month (1.25x average, set 15 Jul 2025,
 * unchanged 1 Jun 2026), contract 6+ months, degree or 5 years relevant
 * experience; threshold resets yearly around July.
 *
 * We never guess exempt-list status from a job title — user answers
 * yes / no / don't know; don't-know uses the 90% gate and needs a check.
 * No degree, language test, age limit, or savings rule is scored for the
 * ordinary work permit. Salary must also match collective-agreement /
 * common-practice level; meeting the number alone is not enough.
 */
export const SE_WORK_SALARY_SEK = 34470;
export const SE_EXEMPT_SALARY_SEK = 28725;
export const SE_BLUE_CARD_SALARY_SEK = 53625;
export const SE_SALARY_FROM = "16 June 2026";

export type SwedenDerived = {
  seOfferOk: boolean;
  seSalaryKnown: boolean;
  seExemptNeedsCheck: boolean;
  seWorkPermitThresholdSek: number;
  seWorkSalaryOk: boolean;
  seWorkPermitGapSek: number;
  seInsuranceUnionOk: boolean;
  seWorkPermitOk: boolean;
  seBlueCardThresholdSek: number;
  seBlueSalaryOk: boolean;
  seBlueCardGapSek: number;
  seBlueContractOk: boolean;
  seBlueQualOk: boolean;
  seBlueCardOk: boolean;
};

export function deriveSweden(profile: VisaProfile): SwedenDerived {
  const salary = profile.seSalarySekMonthly;
  const salaryKnown = typeof salary === "number" && Number.isFinite(salary);
  const pay = salaryKnown ? (salary as number) : 0;
  const offerOk = Boolean(profile.hasJobOffer);
  const exempt = profile.seExemptOccupation ?? "unknown";
  const threshold = exempt === "yes" ? SE_EXEMPT_SALARY_SEK : SE_WORK_SALARY_SEK;
  const workSalaryOk = salaryKnown && pay >= threshold;
  const insuranceUnionOk = profile.seInsuranceUnion === "yes";
  const blueSalaryOk = salaryKnown && pay >= SE_BLUE_CARD_SALARY_SEK;
  const contract = profile.seContractMonths;
  const blueContractOk = typeof contract === "number" && Number.isFinite(contract) && contract >= 6;
  const hasDegree = ["bachelor", "master", "phd"].includes(profile.education);
  const blueQualOk = hasDegree || profile.yearsExperience >= 5;
  return {
    seOfferOk: offerOk,
    seSalaryKnown: salaryKnown,
    seExemptNeedsCheck: exempt === "unknown",
    seWorkPermitThresholdSek: threshold,
    seWorkSalaryOk: workSalaryOk,
    seWorkPermitGapSek: salaryKnown ? Math.max(0, threshold - pay) : threshold,
    seInsuranceUnionOk: insuranceUnionOk,
    seWorkPermitOk: offerOk && workSalaryOk && insuranceUnionOk,
    seBlueCardThresholdSek: SE_BLUE_CARD_SALARY_SEK,
    seBlueSalaryOk: blueSalaryOk,
    seBlueCardGapSek: salaryKnown ? Math.max(0, SE_BLUE_CARD_SALARY_SEK - pay) : SE_BLUE_CARD_SALARY_SEK,
    seBlueContractOk: blueContractOk,
    seBlueQualOk: blueQualOk,
    seBlueCardOk: offerOk && blueSalaryOk && blueContractOk && blueQualOk && insuranceUnionOk,
  };
}
