import type { VisaProfile } from "./types";
/**
 * South Korea fixed rules (official MOJ/HiKorea/law.go.kr/Visa Portal/
 * Work24, researched 19 Dec 2026). E-7 needs a Korean employer offer, a
 * job on the government E-7 list, degree/experience rule, and pay at or
 * above the 2026 floor: E-7-1 KRW 31,120,000/year, E-7-2/E-7-3
 * KRW 25,890,000/year (MOJ Notice 2025-406, 1 Feb-31 Dec 2026 only).
 * Floors expire 31 December 2026; review January 2027. From 1 Jan 2027
 * this fails closed until the 2027 notice is coded — never guess.
 * Some jobs have their own pay rule instead of the general floor.
 * Degree/experience: related master or higher, OR related bachelor +
 * 1 year related experience, OR 5 years related experience.
 * F-2-7 points residence is a step-up only for people already in Korea:
 * common points age/education/Korean TOPIK/income, pass 80, labelled
 * before bonus (bonus up to +40, checked by immigration). Category
 * gate also applies and is never scored here.
 * E-7-4, F-2-R, D-10 and E-9 are info-only on the guide page, never
 * scored. Spouse on F-3 cannot work on that visa alone. F-5 PR income
 * bar is about 2x average national income, about KRW 105 million/year
 * at 2026 levels, plus a Korean test. No promise.
 */
export type SouthKoreaDerived = {
  krOfferOk: boolean; krSalaryKnown: boolean; krE7TypeKnown: boolean;
  krFloorKrw: number; krSalaryOk: boolean; krSalaryGapKrw: number;
  krNeedsTypeCheck: boolean; krFloorExpired: boolean;
  krJobListedOk: boolean; krJobListedKnown: boolean;
  krQualExpOk: boolean; krQualExpGapYears: number; krE7Ok: boolean;
  krEmployerChecked: boolean;
  krInKoreaOk: boolean; krF27AgePoints: number; krF27EducationPoints: number;
  krF27TopikPoints: number; krF27IncomePoints: number; krF27IncomeKnown: boolean;
  krF27Points: number; krF27Gap80: number; krF27PointsOk: boolean;
  krF27CategoryChecked: boolean; krWording: string;
};
const num = (v: number | null | undefined) =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
export function deriveSouthKorea(
  profile: VisaProfile,
  asOf: string | Date = new Date(),
): SouthKoreaDerived {
  const date = typeof asOf === "string" ? asOf : asOf.toISOString().slice(0, 10);
  const expired = date > "2026-12-31";
  const salary = num(profile.krSalaryKrwYearly);
  const known = salary !== null;
  const pay = salary ?? 0;
  const type = profile.krE7Type ?? "unknown";
  const floor = type === "e7_1" ? 31120000 : type === "e7_2" || type === "e7_3" ? 25890000 : 31120000;
  const needsType = known && type === "unknown" && pay >= 25890000 && pay < 31120000;
  const salaryOk = known && !expired && pay >= floor && !needsType;
  const gap = !known ? floor : pay < 25890000 ? 25890000 - pay : type === "e7_1" && pay < 31120000 ? 31120000 - pay : 0;
  const listed = profile.krJobListed ?? "unknown";
  const related = profile.krDegreeRelated ?? "unknown";
  const exp = num(profile.krRelatedExpYears) ?? profile.yearsExperience ?? 0;
  const degree = profile.education;
  const qualExpOk =
    ((degree === "master" || degree === "phd") && related === "yes") ||
    (degree === "bachelor" && related === "yes" && exp >= 1) ||
    exp >= 5;
  const qualGap = qualExpOk ? 0 : degree === "bachelor" && related === "yes" ? Math.max(0, 1 - exp) : Math.max(0, 5 - exp);
  const offer = Boolean(profile.hasJobOffer);
  // F-2-7 common points (MOJ Notice 2025-408). STEM unknown counts as
  // other field (lower points) — never guess.
  const age = profile.age;
  const agePoints = age <= 24 ? 23 : age <= 29 ? 25 : age <= 34 ? 23 : age <= 39 ? 20 : age <= 44 ? 12 : age <= 50 ? 8 : 3;
  const stem = profile.krDegreeStem === "yes";
  const eduPoints =
    degree === "phd" ? (stem ? 25 : 20)
    : degree === "master" ? (stem ? 20 : 17)
    : degree === "bachelor" ? (stem ? 17 : 15)
    : 0;
  const topik = profile.krTopik ?? "none";
  const topikPoints = topik === "5" || topik === "6" ? 20 : topik === "4" ? 15 : topik === "3" ? 10 : topik === "2" ? 5 : topik === "1" ? 3 : 0;
  const income = num(profile.krLastYearIncomeKrw);
  const inc = income ?? 0;
  const incomePoints =
    income === null ? 0
    : inc >= 100000000 ? 60 : inc >= 90000000 ? 58 : inc >= 80000000 ? 56
    : inc >= 70000000 ? 53 : inc >= 60000000 ? 50 : inc >= 50000000 ? 45
    : inc >= 40000000 ? 40 : inc >= 30000000 ? 30 : inc >= 25882560 ? 10 : 0; // 2026 minimum-wage level (KRW 2,156,880/month x 12) to <30M = 10
  const points = agePoints + eduPoints + topikPoints + incomePoints;
  const inKorea = profile.krInKorea === "yes";
  const wording =
    `South Korea E-7 needs a job offer in Korea, a job on Korea's E-7 list, and pay at or above the 2026 floor: E-7-1 KRW 31,120,000/year, E-7-2 and E-7-3 KRW 25,890,000/year. ` +
    `These pay floors expire on 31 December 2026 — we review them in January 2027 and will not guess the new number. Some jobs have their own pay rule instead, so check your exact job. ` +
    (needsType ? "Your pay is between the two floors and your E-7 type is unknown, so this needs a type check before it can pass. " : "") +
    (expired ? "The 2026 pay floors have expired and the 2027 floors are being updated, so E-7 pay cannot pass here yet. " : "") +
    `F-2-7 points residence is a step-up only if you are already in Korea: 80 points to pass, shown before bonus (bonus up to +40, checked by immigration). ` +
    `Your spouse can live with you on F-3, but your spouse cannot work on the F-3 family visa alone. ` +
    `Permanent residence (F-5) exists, but for most workers the income bar is about double average national income, about KRW 105 million a year at 2026 levels, plus a Korean test. No promise.`;
  return {
    krOfferOk: offer, krSalaryKnown: known, krE7TypeKnown: type !== "unknown",
    krFloorKrw: floor, krSalaryOk: salaryOk, krSalaryGapKrw: gap,
    krNeedsTypeCheck: needsType, krFloorExpired: expired,
    krJobListedOk: listed === "yes", krJobListedKnown: listed !== "unknown",
    krQualExpOk: qualExpOk, krQualExpGapYears: qualGap,
    krE7Ok: offer && salaryOk && listed === "yes" && qualExpOk,
    krEmployerChecked: false,
    krInKoreaOk: inKorea, krF27AgePoints: agePoints,
    krF27EducationPoints: eduPoints, krF27TopikPoints: topikPoints,
    krF27IncomePoints: incomePoints, krF27IncomeKnown: income !== null,
    krF27Points: points, krF27Gap80: Math.max(0, 80 - points),
    krF27PointsOk: inKorea && points >= 80,
    krF27CategoryChecked: false, krWording: wording,
  };
}
