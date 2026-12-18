import type { VisaProfile } from "./types";
/**
 * Singapore fixed rules (official MOM/ICA, researched 19 Dec 2026).
 * EP Stage 1 salary floor by age/sector, date-switched 1 Jan 2027.
 * COMPASS needs 40: only known person points scored — C2 degree tier
 * (top-tier 20/other degree 10/none or unknown 0, self-declared) and
 * C5 shortage job yes = +10 to +20 range (depends on firm). C1 salary
 * benchmark unknown (no MOM tables coded) never guessed; C3/C4/C6 are
 * firm points, unscored. Never say a person passes COMPASS from these
 * answers: show known, still needed, employer runs MOM SAT.
 * Exempt at fixed salary >= S$22,500. S Pass salary ladders both
 * dates/sectors; quota/levy S$650 employer side, info only.
 * PR discretionary, never scored/promised. Tech.Pass closes
 * 27 Jan 2027 23:59, ONE Pass info-only. No English test.
 * Ladders indexed age 23..45 (clamped), exact from research tables.
 */
const EP_GENERAL_2026 = [5600,5832,6064,6295,6527,6759,6991,7223,7455,7686,7918,8150,8382,8614,8845,9077,9309,9541,9773,10005,10236,10468,10700];
const EP_GENERAL_2027 = [6000,6250,6500,6750,7000,7250,7500,7750,8000,8250,8500,8750,9000,9250,9500,9750,10000,10250,10500,10750,11000,11250,11500];
const EP_FINANCE_2026 = [6200,6455,6709,6964,7218,7473,7727,7982,8236,8491,8745,9000,9255,9509,9764,10018,10273,10527,10782,11036,11291,11545,11800];
const EP_FINANCE_2027 = [6600,6877,7155,7432,7709,7986,8264,8541,8818,9095,9373,9650,9927,10205,10482,10759,11036,11314,11591,11868,12145,12423,12700];
const SP_GENERAL_2026 = [3300,3368,3436,3505,3573,3641,3709,3777,3845,3914,3982,4050,4118,4186,4255,4323,4391,4459,4527,4595,4664,4732,4800];
const SP_GENERAL_2027 = [3600,3668,3736,3805,3873,3941,4009,4077,4145,4214,4282,4350,4418,4486,4555,4623,4691,4759,4827,4895,4964,5032,5100];
const SP_FINANCE_2026 = [3800,3884,3968,4052,4136,4220,4305,4389,4473,4557,4641,4725,4809,4893,4977,5061,5145,5230,5314,5398,5482,5566,5650];
const SP_FINANCE_2027 = [4000,4075,4150,4225,4300,4375,4450,4525,4600,4675,4750,4825,4900,4975,5050,5125,5200,5275,5350,5425,5500,5575,5650];
export const SG_COMPASS_EXEMPT_SGD = 22500;
export const SG_FAMILY_GATE_SGD = 6000;
export type SingaporeDerived = {
  sgOfferOk: boolean; sgSalaryKnown: boolean; sgSectorKnown: boolean;
  sgEpFloorSgd: number; sgEpFloorGeneralSgd: number; sgEpFloorFinanceSgd: number;
  sgEpSalaryOk: boolean; sgEpGapSgd: number; sgEpOk: boolean;
  sgSPassFloorSgd: number; sgSPassFloorGeneralSgd: number; sgSPassFloorFinanceSgd: number;
  sgSPassSalaryOk: boolean; sgSPassGapSgd: number; sgSPassOk: boolean;
  sgC2Points: number; sgC5PointsMin: number; sgC5PointsMax: number;
  sgKnownPointsMin: number; sgKnownPointsMax: number;
  sgStillNeededMin: number; sgStillNeededMax: number;
  sgCompassExempt: boolean; sgCompassCheckedOrExempt: boolean;
  sgQuotaChecked: boolean; sgFamilySalaryOk: boolean; sgCompassWording: string;
};
const idx = (age: number) => Math.min(45, Math.max(23, Math.floor(age))) - 23;
export function deriveSingapore(profile: VisaProfile, asOf: string | Date = new Date()): SingaporeDerived {
  const date = typeof asOf === "string" ? asOf.slice(0, 10) : asOf.toISOString().slice(0, 10);
  const from2027 = date >= "2027-01-01";
  const i = idx(profile.age);
  const epG = (from2027 ? EP_GENERAL_2027 : EP_GENERAL_2026)[i];
  const epF = (from2027 ? EP_FINANCE_2027 : EP_FINANCE_2026)[i];
  const spG = (from2027 ? SP_GENERAL_2027 : SP_GENERAL_2026)[i];
  const spF = (from2027 ? SP_FINANCE_2027 : SP_FINANCE_2026)[i];
  const fin = profile.sgFinancialSector ?? "unknown";
  const sectorKnown = fin === "yes" || fin === "no";
  // Sector unknown: floor shown is general, but salary only counts as
  // meeting the floor at the higher finance floor (honest, no guess).
  const epFloor = fin === "yes" ? epF : epG;
  const spFloor = fin === "yes" ? spF : spG;
  const epGate = sectorKnown ? epFloor : epF;
  const spGate = sectorKnown ? spFloor : spF;
  const salary = profile.sgSalarySgdMonthly;
  const known = typeof salary === "number" && Number.isFinite(salary);
  const pay = known ? (salary as number) : 0;
  const offer = Boolean(profile.hasJobOffer);
  const c2 = profile.sgDegreeTier === "top_tier" ? 20 : profile.sgDegreeTier === "other_degree" ? 10 : 0;
  const sol = profile.sgShortageOccupation === "yes";
  const c5Min = sol ? 10 : 0, c5Max = sol ? 20 : 0;
  const knownMin = c2 + c5Min, knownMax = c2 + c5Max;
  const exempt = known && pay >= SG_COMPASS_EXEMPT_SGD;
  const stillMin = exempt ? 0 : Math.max(0, 40 - knownMax);
  const stillMax = exempt ? 0 : Math.max(0, 40 - knownMin);
  const knownText = knownMin === knownMax ? `${knownMin}` : `${knownMin} to ${knownMax}`;
  const stillText = stillMin === stillMax ? `${stillMin}` : `${stillMin} to ${stillMax}`;
  const wording = exempt
    ? `Known points: ${knownText}. Your fixed salary is at least S$22,500, so COMPASS does not apply. Stage 1 salary floor still applies, and your employer applies. This is not a promise of approval.`
    : `Known points from your answers: ${knownText} of 40 (degree tier${sol ? " plus shortage-job bonus range" : ""}, self-declared). Still needed: at least ${stillText} more points. The rest depends on salary benchmark C1 and your employer's workforce (C3/C4/C6), which we cannot score. Ask your employer to run MOM's free Self-Assessment Tool (SAT) before applying. This is not a promise of approval.`;
  return {
    sgOfferOk: offer, sgSalaryKnown: known, sgSectorKnown: sectorKnown,
    sgEpFloorSgd: epFloor, sgEpFloorGeneralSgd: epG, sgEpFloorFinanceSgd: epF,
    sgEpSalaryOk: known && pay >= epGate, sgEpGapSgd: known ? Math.max(0, epGate - pay) : epGate,
    sgEpOk: offer && known && pay >= epGate,
    sgSPassFloorSgd: spFloor, sgSPassFloorGeneralSgd: spG, sgSPassFloorFinanceSgd: spF,
    sgSPassSalaryOk: known && pay >= spGate, sgSPassGapSgd: known ? Math.max(0, spGate - pay) : spGate,
    sgSPassOk: offer && known && pay >= spGate,
    sgC2Points: c2, sgC5PointsMin: c5Min, sgC5PointsMax: c5Max,
    sgKnownPointsMin: knownMin, sgKnownPointsMax: knownMax,
    sgStillNeededMin: stillMin, sgStillNeededMax: stillMax,
    sgCompassExempt: exempt, sgCompassCheckedOrExempt: exempt,
    sgQuotaChecked: false, sgFamilySalaryOk: known && pay >= SG_FAMILY_GATE_SGD,
    sgCompassWording: wording,
  };
}
