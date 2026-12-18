import type { VisaProfile } from "./types";
/**
 * Spain fixed rules (official UGE/BOE/INE, researched 19 Dec 2026).
 * EU Blue Card 2026: EUR 41,356.36/year (1.4x INE mean EUR 29,540.26),
 * reduced EUR 33,085.09 only recent graduate <=3 years or hard-to-fill
 * groups 1-2 (asked, never guessed). Contract/offer 6+ months, degree
 * 3+ years or 5y relevant experience (ICT 3y in last 7).
 * Teleworker 2026: EUR 2,442/month gross (200% SMI EUR 1,221), first
 * family member +EUR 916, each extra +EUR 305; foreign employer/clients
 * 3+ months, degree or 3y experience, Spanish clients max 20% if
 * self-employed. PAC national salary UNKNOWN official -> info-only,
 * never scored. PR 5 years, citizenship 10 years PK/IN + Spanish A2.
 * English/savings/age/Spanish level never scored. Review SMI Jan-Feb
 * and INE wage survey ~May yearly.
 */
export const ES_BLUE_SALARY_EUR = 41356.36;
export const ES_BLUE_REDUCED_EUR = 33085.09;
export const ES_TELE_INCOME_EUR = 2442;
export const ES_TELE_FAMILY_FIRST_EUR = 916;
export const ES_TELE_FAMILY_EXTRA_EUR = 305;
export type SpainDerived = {
  esOfferOk: boolean; esSalaryKnown: boolean; esReducedOk: boolean;
  esBlueThresholdEur: number; esBlueSalaryOk: boolean; esBlueGapEur: number;
  esBlueContractOk: boolean; esBlueQualOk: boolean; esBlueOk: boolean;
  esRemoteOk: boolean; esTeleThresholdEur: number; esTeleIncomeOk: boolean;
  esTeleGapEur: number; esTeleMonthsOk: boolean; esTeleQualOk: boolean;
  esTeleClientsOk: boolean; esTeleOk: boolean;
};
export function deriveSpain(profile: VisaProfile): SpainDerived {
  const salary = profile.esSalaryEurYearly;
  const known = typeof salary === "number" && Number.isFinite(salary);
  const pay = known ? (salary as number) : 0;
  const offer = Boolean(profile.hasJobOffer);
  const grad = profile.esGraduationYear;
  const recentGrad = typeof grad === "number" && Number.isFinite(grad) && grad >= 2023 && grad <= 2026;
  const reducedOk = recentGrad || profile.esHardToFillListed === "yes";
  const threshold = reducedOk ? ES_BLUE_REDUCED_EUR : ES_BLUE_SALARY_EUR;
  const degree = ["bachelor", "master", "phd"].includes(profile.education);
  const ict = /software|it|tech|computer/i.test(profile.fieldOfWork);
  const blueQual = degree || profile.yearsExperience >= 5 || (ict && profile.yearsExperience >= 3);
  const contract = profile.esContractMonths;
  const contractOk = typeof contract === "number" && Number.isFinite(contract) && contract >= 6;
  const income = profile.esRemoteIncomeEurMonthly;
  const incomeKnown = typeof income === "number" && Number.isFinite(income);
  const inc = incomeKnown ? (income as number) : 0;
  const fam = Math.max(0, Math.floor(profile.esFamilyCount ?? 0));
  const teleThreshold = ES_TELE_INCOME_EUR + (fam >= 1 ? ES_TELE_FAMILY_FIRST_EUR : 0) + Math.max(0, fam - 1) * ES_TELE_FAMILY_EXTRA_EUR;
  const remote = profile.esRemoteWork === "yes";
  const months = profile.esRemoteMonths;
  const monthsOk = typeof months === "number" && Number.isFinite(months) && months >= 3;
  const teleQual = degree || profile.yearsExperience >= 3;
  const clientsOk = profile.esSpanishClientsShare !== "over_20";
  return {
    esOfferOk: offer, esSalaryKnown: known, esReducedOk: reducedOk,
    esBlueThresholdEur: threshold,
    esBlueSalaryOk: known && pay >= threshold,
    esBlueGapEur: known ? Math.max(0, Math.round((threshold - pay) * 100) / 100) : threshold,
    esBlueContractOk: contractOk, esBlueQualOk: blueQual,
    esBlueOk: offer && known && pay >= threshold && contractOk && blueQual,
    esRemoteOk: remote, esTeleThresholdEur: teleThreshold,
    esTeleIncomeOk: incomeKnown && inc >= teleThreshold,
    esTeleGapEur: incomeKnown ? Math.max(0, teleThreshold - inc) : teleThreshold,
    esTeleMonthsOk: monthsOk, esTeleQualOk: teleQual, esTeleClientsOk: clientsOk,
    esTeleOk: remote && incomeKnown && inc >= teleThreshold && monthsOk && teleQual && clientsOk,
  };
}
