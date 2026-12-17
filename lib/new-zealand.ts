import type { VisaProfile } from "./types";

/**
 * New Zealand fixed-rules helpers (official Immigration New Zealand rules,
 * researched and re-verified 17-18 Dec 2026).
 *
 * SMC wage threshold NZD $35.00/hour from 9 March 2026 (ANZSCO levels 1-3).
 * It updates yearly with the median wage — re-check
 * https://www.immigration.govt.nz/live/resident-visas-to-live-in-new-zealand/skilled-residence-pathways-in-new-zealand/skilled-migrant-category-pathway-to-residence/pay-rates-for-the-skilled-migrant-category-resident-visa/
 * before 2027 use. Green List roles/rates change too; we never guess a
 * user's Green List tier from their job title — they tell us yes/no/unknown.
 */
export const NZ_WAGE_THRESHOLD_NZD_HOURLY = 35;
export const NZ_WAGE_THRESHOLD_FROM = "9 March 2026";
export const NZ_SMC_POINTS_NEEDED = 6;

export type NewZealandDerived = {
  nzAgeOk: boolean;
  nzEnglishOk: boolean;
  /** Job offer from an INZ-accredited employer (user-confirmed). */
  nzOfferOk: boolean;
  nzPayKnown: boolean;
  nzPayMeetsThreshold: boolean;
  nzQualificationPoints: number;
  nzIncomePoints: number;
  nzWorkTopUpPoints: number;
  /** Best single category (qualification or income) + NZ work top-up. */
  nzSmcPoints: number;
  nzSmcPointsOk: boolean;
  nzSmcPointsGap: number;
  nzAewvSkillOk: boolean;
  /** User says the role is Green List Tier 1 AND accredited offer + pay gate. */
  nzGreenListOk: boolean;
};

function qualificationPoints(profile: VisaProfile): number {
  const nz = profile.nzQualificationPlace === "new_zealand";
  switch (profile.education) {
    case "phd":
      return 6;
    case "master":
      // Overseas master's 5 (bachelor's also required). NZ master's 6 needs
      // 30 weeks full-time study + a bachelor's; the form asks NZ vs overseas
      // only, so NZ master's is scored 6 and the page/result tells the user
      // to check the 30-week rule on the official page.
      return nz ? 6 : 5;
    case "bachelor":
      return nz ? 5 : 4;
    default:
      return 0;
  }
}

function incomePoints(pay: number | null | undefined): number {
  if (typeof pay !== "number" || !Number.isFinite(pay)) return 0;
  if (pay >= NZ_WAGE_THRESHOLD_NZD_HOURLY * 3) return 6; // NZD $105/hr
  if (pay >= NZ_WAGE_THRESHOLD_NZD_HOURLY * 2) return 4; // NZD $70/hr
  if (pay >= NZ_WAGE_THRESHOLD_NZD_HOURLY * 1.5) return 3; // NZD $52.50/hr
  return 0;
}

function workTopUpPoints(years: number | null | undefined): number {
  if (typeof years !== "number" || !Number.isFinite(years)) return 0;
  if (years >= 2) return 3;
  if (years >= 1.5) return 2;
  if (years >= 1) return 1;
  return 0;
}

export function deriveNewZealand(profile: VisaProfile): NewZealandDerived {
  const pay = profile.nzPayNzdHourly;
  const payKnown = typeof pay === "number" && Number.isFinite(pay);
  const offerOk = profile.nzAccreditedOffer === "yes";
  const qualPoints = qualificationPoints(profile);
  const incPoints = incomePoints(pay);
  const topUp = workTopUpPoints(profile.nzSkilledWorkYears);
  // Points come from ONE category (qualification, income, or registration)
  // plus NZ skilled-work top-up. Registration points (3-6) depend on
  // training years we do not ask, so they are never counted here — the
  // result tells registered users to check the official table.
  const smcPoints = Math.max(qualPoints, incPoints) + topUp;

  const englishOk =
    (profile.englishTest === "ielts" &&
      typeof profile.testScore === "number" &&
      profile.testScore >= 6.5) ||
    (profile.englishTest === "toefl" &&
      typeof profile.testScore === "number" &&
      profile.testScore >= 79);

  const aewvSkillOk =
    profile.yearsExperience >= 2 ||
    ["bachelor", "master", "phd"].includes(profile.education) ||
    (payKnown && (pay as number) >= NZ_WAGE_THRESHOLD_NZD_HOURLY * 2) ||
    profile.nzGreenListTier1 === "yes";

  return {
    nzAgeOk: profile.age <= 55,
    nzEnglishOk: englishOk,
    nzOfferOk: offerOk,
    nzPayKnown: payKnown,
    nzPayMeetsThreshold: payKnown && (pay as number) >= NZ_WAGE_THRESHOLD_NZD_HOURLY,
    nzQualificationPoints: qualPoints,
    nzIncomePoints: incPoints,
    nzWorkTopUpPoints: topUp,
    nzSmcPoints: smcPoints,
    nzSmcPointsOk: smcPoints >= NZ_SMC_POINTS_NEEDED,
    nzSmcPointsGap: Math.max(0, NZ_SMC_POINTS_NEEDED - smcPoints),
    nzAewvSkillOk: aewvSkillOk,
    nzGreenListOk:
      profile.nzGreenListTier1 === "yes" &&
      offerOk &&
      payKnown &&
      (pay as number) >= NZ_WAGE_THRESHOLD_NZD_HOURLY,
  };
}
