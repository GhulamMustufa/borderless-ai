import type { VisaProfile } from "./types";
/**
 * Portugal fixed rules (official AIMA/MNE/Diario da Republica/DGERT,
 * researched 19 Dec 2026). 2026 mainland minimum wage EUR 920/month,
 * IAS EUR 537.13. D1: Portuguese offer + salary >=920. D3 highly
 * qualified: offer 6+ months, degree or 5y experience, salary bands:
 * >=EUR 2,157 clear (AIMA reference, 2023 data, stale), EUR 1,611.39
 * (3x IAS 2026) to 2,156 amber needs consulate check, below blocked.
 * Tech Visa only certified employer yes: >=EUR 1,342.83 (2.5x IAS),
 * contract 12+ months. D8 remote: foreign income avg last 3 months
 * >=EUR 3,680/month (4x minimum wage) +460 spouse +276/child.
 * Job-seeker visa suspended, cannot apply today, never scored.
 * Spouse generally waits 2 years on D1/D8; D3/EU Blue Card no wait.
 * PR 5 years + basic Portuguese A2. Citizenship 10 years Pakistan/
 * India since May 2026. Age/English/savings never scored. Review
 * minimum wage + IAS every January.
 */
export const PT_MIN_WAGE_EUR = 920;
export const PT_D3_AMBER_EUR = 1611.39;
export const PT_D3_CLEAR_EUR = 2157;
export const PT_TECH_EUR = 1342.83;
export const PT_D8_EUR = 3680;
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
};
const num = (v: number | null | undefined) =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const r2 = (v: number) => Math.round(v * 100) / 100;
export function derivePortugal(profile: VisaProfile): PortugalDerived {
  const salary = num(profile.ptSalaryEurMonthly);
  const known = salary !== null;
  const pay = salary ?? 0;
  const offer = Boolean(profile.hasJobOffer);
  const contract = num(profile.ptContractMonths);
  const degree = ["bachelor", "master", "phd"].includes(profile.education);
  const qual = degree || profile.yearsExperience >= 5;
  const band = !known ? "unknown" as const : pay >= PT_D3_CLEAR_EUR ? "clear" as const : pay >= PT_D3_AMBER_EUR ? "amber" as const : "blocked" as const;
  const fam = Math.max(0, Math.floor(profile.ptFamilyCount ?? 0));
  const d8Threshold = PT_D8_EUR + (fam >= 1 ? 460 : 0) + Math.max(0, fam - 1) * 276;
  const income = num(profile.ptRemoteIncomeEurMonthly);
  const inc = income ?? 0;
  const remote = profile.ptRemoteWork === "yes";
  const foreign = profile.ptRemoteForeign === "yes";
  const wording =
    `Portugal 2026: D1 work needs a Portuguese job offer and salary at least EUR 920/month (mainland minimum wage). ` +
    `D3 highly qualified needs an offer of 6+ months, a degree or 5 years experience, and salary EUR 1,611.39/month or more (3x IAS); ` +
    `EUR 1,611.39 to EUR 2,156 is amber and needs a consulate check because the AIMA EUR 2,157 reference uses stale 2023 data. ` +
    `Tech Visa only if the employer is certified: EUR 1,342.83/month and 12+ month contract. ` +
    `D8 remote needs foreign income of at least EUR 3,680/month on average over the last 3 months, plus family money. ` +
    `Portugal's job-seeker visa is suspended — you cannot apply for it today. Anyone selling it is selling something that does not exist right now. ` +
    `Spouse generally waits 2 years before family reunification on D1 and D8; D3 and EU Blue Card family has no wait. ` +
    `Permanent residence: 5 years plus basic Portuguese (A2). Citizenship: 10 years for Pakistan and India since May 2026; old 5-year passport guides are out of date.`;
  return {
    ptOfferOk: offer, ptSalaryKnown: known,
    ptD1SalaryOk: known && pay >= PT_MIN_WAGE_EUR,
    ptD1GapEur: known ? r2(Math.max(0, PT_MIN_WAGE_EUR - pay)) : PT_MIN_WAGE_EUR,
    ptD1Ok: offer && known && pay >= PT_MIN_WAGE_EUR,
    ptContract6Ok: contract !== null && contract >= 6,
    ptContract12Ok: contract !== null && contract >= 12,
    ptD3QualOk: qual, ptD3Band: band, ptD3NeedsCheck: band === "amber",
    ptD3GapEur: known ? r2(Math.max(0, PT_D3_AMBER_EUR - pay)) : PT_D3_AMBER_EUR,
    ptD3Ok: offer && band === "clear" && contract !== null && contract >= 6 && qual,
    ptTechCertifiedOk: profile.ptTechVisaCertified === "yes",
    ptTechSalaryOk: known && pay >= PT_TECH_EUR,
    ptTechGapEur: known ? r2(Math.max(0, PT_TECH_EUR - pay)) : PT_TECH_EUR,
    ptTechOk: offer && profile.ptTechVisaCertified === "yes" && known && pay >= PT_TECH_EUR && contract !== null && contract >= 12 && qual,
    ptRemoteOk: remote, ptRemoteForeignOk: foreign,
    ptD8ThresholdEur: d8Threshold,
    ptD8IncomeOk: income !== null && inc >= d8Threshold,
    ptD8GapEur: income !== null ? r2(Math.max(0, d8Threshold - inc)) : d8Threshold,
    ptD8Ok: remote && foreign && income !== null && inc >= d8Threshold,
    ptFamilyCount: fam,
    ptPrPortugueseOk: profile.ptPortugueseLevel === "a2" || profile.ptPortugueseLevel === "b1_plus",
    ptEmployerChecked: false,
    ptWording: wording,
  };
}
