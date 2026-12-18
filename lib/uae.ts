import type { VisaProfile } from "./types";
/**
 * UAE fixed rules (official u.ae / ICP / GDRFA, researched 19 Dec 2026).
 * Job-first country, NO PR through these routes: Standard 2 years
 * (employer applies, no official salary/degree/English rule found — none
 * invented), Green skilled 5 years (contract + MoHRE level 1-3 +
 * bachelor's + AED 15,000/month, verified ICP+GDRFA), Golden skilled
 * 10 years (contract + level 1-2 + bachelor's + AED 30,000/month from
 * official MOFA + Abu Dhabi ADDED rows; check ICP/GDRFA for your emirate).
 * English/savings/experience never scored. Review Jun + Dec 2027.
 */
export const AE_GREEN_SALARY_AED = 15000;
export const AE_GOLDEN_SALARY_AED = 30000;
export const AE_FAMILY_SALARY_AED = 4000;
export type UaeDerived = {
  aeOfferOk: boolean; aeSalaryKnown: boolean; aeDegreeOk: boolean;
  aeLevelGreenOk: boolean; aeLevelGoldenOk: boolean; aeLevelNeedsCheck: boolean;
  aeStandardOk: boolean; aeGreenOk: boolean; aeGreenGapAed: number;
  aeGoldenOk: boolean; aeGoldenGapAed: number;
  aeFamilySalaryOk: boolean; aePrGoalWeakFit: boolean;
};
export function deriveUae(profile: VisaProfile): UaeDerived {
  const salary = profile.aeSalaryAedMonthly;
  const known = typeof salary === "number" && Number.isFinite(salary);
  const pay = known ? (salary as number) : 0;
  const offer = Boolean(profile.hasJobOffer);
  const degree = ["bachelor", "master", "phd"].includes(profile.education);
  const level = profile.aeMohreLevel ?? "unknown";
  const greenLevel = ["1", "2", "3"].includes(level);
  const goldenLevel = ["1", "2"].includes(level);
  return {
    aeOfferOk: offer, aeSalaryKnown: known, aeDegreeOk: degree,
    aeLevelGreenOk: greenLevel, aeLevelGoldenOk: goldenLevel,
    aeLevelNeedsCheck: level === "unknown",
    aeStandardOk: offer && profile.age >= 18,
    aeGreenOk: offer && known && pay >= AE_GREEN_SALARY_AED && degree && greenLevel,
    aeGreenGapAed: known ? Math.max(0, AE_GREEN_SALARY_AED - pay) : AE_GREEN_SALARY_AED,
    aeGoldenOk: offer && known && pay >= AE_GOLDEN_SALARY_AED && degree && goldenLevel,
    aeGoldenGapAed: known ? Math.max(0, AE_GOLDEN_SALARY_AED - pay) : AE_GOLDEN_SALARY_AED,
    aeFamilySalaryOk: known && pay >= AE_FAMILY_SALARY_AED,
    aePrGoalWeakFit: profile.goal === "pr",
  };
}
