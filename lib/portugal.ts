import type { VisaProfile } from "./types";
/**
 * Portugal fixed rules (official AIMA/MNE/Diario da Republica/DGERT).
 * 2027 amounts verified 2 Jan 2027 in Diario da Republica: mainland
 * minimum wage EUR 970/month (Decreto-Lei 236-B/2026, from 1 Jan
 * 2027), IAS EUR 555.39 (Portaria 620-E/2026/1). So D1 >=970, D3
 * amber >=EUR 1,666.17 (3x IAS) to 2,156 needs consulate check,
 * >=EUR 2,157 clear (AIMA reference, 2023 data, stale), Tech Visa
 * certified employer only >=EUR 1,388.48 (2.5x IAS) + 12 months,
 * D8 foreign income >=EUR 3,880/month (4x minimum wage) +485 spouse
 * +291/child. 2026 dates keep 2026 amounts (920 / IAS 537.13).
 * Amounts expire 31 December 2027; after that this fails closed
 * like South Korea until the next official amounts are coded.
 * Job-seeker visa suspended, cannot apply today, never scored.
 * Spouse generally waits 2 years on D1/D8; D3/EU Blue Card no wait.
 * PR 5 years + basic Portuguese A2. Citizenship 10 years Pakistan/
 * India since May 2026. Age/English/savings never scored. Review
 * minimum wage + IAS every January.
 */
export const PT_AMOUNTS = {
  2026: { minWage: 920, ias: 537.13, d3Amber: 1611.39, tech: 1342.83, d8: 3680, spouse: 460, child: 276 },
  2027: { minWage: 970, ias: 555.39, d3Amber: 1666.17, tech: 1388.48, d8: 3880, spouse: 485, child: 291 },
} as const;
export const PT_MIN_WAGE_EUR = PT_AMOUNTS[2027].minWage;
export const PT_D3_AMBER_EUR = PT_AMOUNTS[2027].d3Amber;
export const PT_D3_CLEAR_EUR = 2157;
export const PT_TECH_EUR = PT_AMOUNTS[2027].tech;
export const PT_D8_EUR = PT_AMOUNTS[2027].d8;
export type PortugalDerived = {
  ptOfferOk: boolean; ptSalaryKnown: boolean;
  ptD1SalaryOk: boolean; ptD1GapEur: number; ptD1Ok: boolean;
  ptContract6Ok: boolean; ptContract12Ok: boolean; ptD3QualOk: boolean;
  ptD3Band: "clear" | "amber" | "blocked" | "unknown";
  ptD3NeedsCheck: boolean; ptD3GapEur: number; ptD3Ok: boolean;
  ptTechCertifiedOk: boolean; ptTechSalaryOk: boolean; ptTechGapEur: number; ptTechOk: boolean;
  ptRemoteOk: boolean; ptRemoteForeignOk: boolean;
  ptD8ThresholdEur: number; ptD8IncomeOk: boolean; ptD8GapEur: number; ptD8Ok: boolean;
  ptFamilyCount: number; ptPrPortugueseOk: boolean; ptEmployerChecked: boolean; ptWording: string;
  ptAmountsYear: 2026 | 2027; ptAmountsExpired: boolean;
};
const num = (v: number | null | undefined) =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const r2 = (v: number) => Math.round(v * 100) / 100;
export function derivePortugal(profile: VisaProfile, asOf: string | Date = new Date()): PortugalDerived {
  const date = typeof asOf === "string" ? asOf : asOf.toISOString().slice(0, 10);
  const year = date >= "2027-01-01" ? 2027 : 2026;
  const expired = date > "2027-12-31";
  const amt = PT_AMOUNTS[year];
  const salary = num(profile.ptSalaryEurMonthly);
  const known = salary !== null;
  const pay = salary ?? 0;
  const offer = Boolean(profile.hasJobOffer);
  const contract = num(profile.ptContractMonths);
  const degree = ["bachelor", "master", "phd"].includes(profile.education);
  const qual = degree || profile.yearsExperience >= 5;
  const band = expired || !known ? "unknown" as const : pay >= PT_D3_CLEAR_EUR ? "clear" as const : pay >= amt.d3Amber ? "amber" as const : "blocked" as const;
  const fam = Math.max(0, Math.floor(profile.ptFamilyCount ?? 0));
  const d8Threshold = amt.d8 + (fam >= 1 ? amt.spouse : 0) + Math.max(0, fam - 1) * amt.child;
  const income = num(profile.ptRemoteIncomeEurMonthly);
  const inc = income ?? 0;
  const remote = profile.ptRemoteWork === "yes";
  const foreign = profile.ptRemoteForeign === "yes";
  const eur = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const wording =
    `Portugal ${year}: D1 work needs a Portuguese job offer and salary at least EUR ${eur(amt.minWage)}/month (mainland minimum wage). ` +
    `D3 highly qualified needs an offer of 6+ months, a degree or 5 years experience, and salary EUR ${eur(amt.d3Amber)}/month or more (3x IAS); ` +
    `EUR ${eur(amt.d3Amber)} to EUR 2,156 is amber and needs a consulate check because the AIMA EUR 2,157 reference uses stale 2023 data. ` +
    `Tech Visa only if the employer is certified: EUR ${eur(amt.tech)}/month and 12+ month contract. ` +
    `D8 remote needs foreign income of at least EUR ${eur(amt.d8)}/month on average over the last 3 months, plus family money. ` +
    (expired ? "These amounts expired on 31 December 2027 and the new official amounts are being updated, so Portugal salary routes cannot pass here yet. " : "") +
    `Portugal's job-seeker visa is suspended — you cannot apply for it today. Anyone selling it is selling something that does not exist right now. ` +
    `Spouse generally waits 2 years before family reunification on D1 and D8; D3 and EU Blue Card family has no wait. ` +
    `Permanent residence: 5 years plus basic Portuguese (A2). Citizenship: 10 years for Pakistan and India since May 2026; old 5-year passport guides are out of date.`;
  return {
    ptOfferOk: offer, ptSalaryKnown: known,
    ptD1SalaryOk: !expired && known && pay >= amt.minWage,
    ptD1GapEur: known ? r2(Math.max(0, amt.minWage - pay)) : amt.minWage,
    ptD1Ok: !expired && offer && known && pay >= amt.minWage,
    ptContract6Ok: contract !== null && contract >= 6,
    ptContract12Ok: contract !== null && contract >= 12,
    ptD3QualOk: qual, ptD3Band: band, ptD3NeedsCheck: band === "amber",
    ptD3GapEur: known ? r2(Math.max(0, amt.d3Amber - pay)) : amt.d3Amber,
    ptD3Ok: !expired && offer && band === "clear" && contract !== null && contract >= 6 && qual,
    ptTechCertifiedOk: profile.ptTechVisaCertified === "yes",
    ptTechSalaryOk: !expired && known && pay >= amt.tech,
    ptTechGapEur: known ? r2(Math.max(0, amt.tech - pay)) : amt.tech,
    ptTechOk: !expired && offer && profile.ptTechVisaCertified === "yes" && known && pay >= amt.tech && contract !== null && contract >= 12 && qual,
    ptRemoteOk: remote, ptRemoteForeignOk: foreign,
    ptD8ThresholdEur: d8Threshold,
    ptD8IncomeOk: !expired && income !== null && inc >= d8Threshold,
    ptD8GapEur: income !== null ? r2(Math.max(0, d8Threshold - inc)) : d8Threshold,
    ptD8Ok: !expired && remote && foreign && income !== null && inc >= d8Threshold,
    ptFamilyCount: fam,
    ptPrPortugueseOk: profile.ptPortugueseLevel === "a2" || profile.ptPortugueseLevel === "b1_plus",
    ptEmployerChecked: false,
    ptWording: wording, ptAmountsYear: year, ptAmountsExpired: expired,
  };
}
