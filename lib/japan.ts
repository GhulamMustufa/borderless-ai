import type { VisaProfile } from "./types";
/**
 * Japan fixed rules (official ISA/MOJ, researched 19 Dec 2026).
 * Engineer/Specialist: Japanese offer + specialist job + related degree
 * or 10y related (international: 3y related; graduate translator/teacher
 * waived). No fixed yen minimum; pay must match a Japanese worker.
 * HSP (i)(b) points only: pass 70, 80 band, salary floor ¥3,000,000/yr.
 * Degree 10/20/30, MBA/MOT +5; related exp 3/5/7/10y = 5/10/15/20;
 * age <=29/30-34/35-39 = 15/10/5; salary x age table exact below;
 * JLPT N2 +10 / N1 +15 (N2 not stacked with Japanese-degree points);
 * Japanese degree +10; listed university yes only +10, unknown = 0.
 * Employer/research bonuses not scored. J-Find/J-Skip info-only.
 * PR 10y normal, 70->3y, 80->1y, discretionary; rules tighten
 * 1 Apr 2027. Review before Apr 2027.
 */
export const JP_HSP_SALARY_FLOOR_JPY = 3000000;
export type JapanDerived = {
  jpOfferOk: boolean; jpSalaryKnown: boolean; jpSalaryFloorOk: boolean;
  jpSalaryGapJpy: number; jpJobTypeOk: boolean; jpQualOk: boolean;
  jpEngineerOk: boolean; jpDegreePoints: number; jpExpPoints: number;
  jpAgePoints: number; jpSalaryPoints: number; jpJlptPoints: number;
  jpJapaneseDegreePoints: number; jpListedPoints: number;
  jpHspPoints: number; jpHspGap70: number; jpHspGap80: number;
  jpHspPoints70: boolean; jpHspOk: boolean; jpHsp80Ok: boolean;
  jpHspBand: "80" | "70" | "below";
};
function salaryPoints(age: number, salary: number): number {
  const col = age <= 29 ? 0 : age <= 34 ? 1 : age <= 39 ? 2 : 3;
  const rows: Array<[number, [number, number, number, number]]> = [
    [10000000, [40, 40, 40, 40]], [9000000, [35, 35, 35, 35]],
    [8000000, [30, 30, 30, 30]], [7000000, [25, 25, 25, 0]],
    [6000000, [20, 20, 20, 0]], [5000000, [15, 15, 0, 0]],
    [4000000, [10, 0, 0, 0]],
  ];
  for (const [min, pts] of rows) if (salary >= min) return pts[col];
  return 0;
}
export function deriveJapan(profile: VisaProfile): JapanDerived {
  const salary = profile.jpSalaryJpyYearly;
  const known = typeof salary === "number" && Number.isFinite(salary);
  const pay = known ? (salary as number) : 0;
  const offer = Boolean(profile.hasJobOffer);
  const job = profile.jpJobType ?? "other";
  const jobOk = ["engineer", "humanities", "international", "international_graduate"].includes(job);
  const degree = ["bachelor", "master", "phd"].includes(profile.education);
  const relExp = Math.max(0, profile.jpRelatedExpYears ?? 0);
  const qual = job === "international" ? relExp >= 3
    : job === "international_graduate" ? degree || relExp >= 3
    : jobOk ? (degree && profile.jpDegreeRelated === "yes") || relExp >= 10
    : false;
  const engineerOk = offer && jobOk && qual;
  const degreePts = (profile.education === "phd" ? 30 : profile.education === "master" ? 20 : profile.education === "bachelor" ? 10 : 0)
    + (profile.jpMba === "yes" && ["master", "phd"].includes(profile.education) ? 5 : 0);
  const expPts = relExp >= 10 ? 20 : relExp >= 7 ? 15 : relExp >= 5 ? 10 : relExp >= 3 ? 5 : 0;
  const agePts = profile.age <= 29 ? 15 : profile.age <= 34 ? 10 : profile.age <= 39 ? 5 : 0;
  const salPts = known ? salaryPoints(profile.age, pay) : 0;
  const jpDegree = profile.jpJapaneseDegree === "yes";
  const jlptPts = profile.jpJlpt === "n1" ? 15 : profile.jpJlpt === "n2" && !jpDegree ? 10 : 0;
  const listedPts = profile.jpListedUniversity === "yes" ? 10 : 0;
  const points = degreePts + expPts + agePts + salPts + jlptPts + (jpDegree ? 10 : 0) + listedPts;
  const floorOk = known && pay >= JP_HSP_SALARY_FLOOR_JPY;
  return {
    jpOfferOk: offer, jpSalaryKnown: known, jpSalaryFloorOk: floorOk,
    jpSalaryGapJpy: known ? Math.max(0, JP_HSP_SALARY_FLOOR_JPY - pay) : JP_HSP_SALARY_FLOOR_JPY,
    jpJobTypeOk: jobOk, jpQualOk: qual, jpEngineerOk: engineerOk,
    jpDegreePoints: degreePts, jpExpPoints: expPts, jpAgePoints: agePts,
    jpSalaryPoints: salPts, jpJlptPoints: jlptPts,
    jpJapaneseDegreePoints: jpDegree ? 10 : 0, jpListedPoints: listedPts,
    jpHspPoints: points, jpHspGap70: Math.max(0, 70 - points),
    jpHspGap80: Math.max(0, 80 - points), jpHspPoints70: points >= 70,
    jpHspOk: engineerOk && floorOk && points >= 70,
    jpHsp80Ok: engineerOk && floorOk && points >= 80,
    jpHspBand: points >= 80 ? "80" : points >= 70 ? "70" : "below",
  };
}
