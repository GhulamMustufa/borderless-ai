import type { VisaProfile } from "./types";
/**
 * Malaysia fixed rules (official ESD/MIDA/MDEC/TalentCorp/MOTAC,
 * researched 19 Dec 2026). EP basic-salary bands from 1 Jun 2026:
 * I RM20,000+, II RM10,000-19,999, III RM5,000-9,999 (manufacturing
 * RM7,000-9,999). Allowances/bonus do not count. Employer applies.
 * DE Rantau from 1 Dec 2026: tech USD36,000/yr, non-tech USD60,000/yr,
 * foreign employer/clients only, contract started 3+ months ago.
 * Tech unknown uses the non-tech bar; never guess tech.
 * RP-T conditional only: 3y EP + RM15,000 basic + 5y experience +
 * qualification + 2y tax; panel decides. RP-T is not PR.
 * No automatic PR from any work pass. MM2H/PVP info-only, never scored.
 * No government language test found. Succession plan Cat II/III
 * from 1 Jan 2027 (employer side).
 */
export type MalaysiaDerived = {
  myOfferOk: boolean; mySalaryKnown: boolean; myManufacturingKnown: boolean;
  myEpCategory: "I" | "II" | "III" | null; myEpFloorRm: number;
  myEpSalaryOk: boolean; myEpGapRm: number; myEpNeedsSectorCheck: boolean;
  myQualExpOk: boolean; myQualExpGapYears: number; myEpOk: boolean;
  myEmployerChecked: boolean;
  myRemoteKnown: boolean; myRemoteThresholdUsd: number;
  myRemoteIncomeOk: boolean; myRemoteGapUsd: number;
  myRemoteTechConditional: boolean; myForeignEmployerOk: boolean;
  myContractOk: boolean; myAgeOk: boolean; myDeRantauOk: boolean;
  myDeApprovalChecked: boolean;
  myRptSalaryOk: boolean; myRptEpYearsOk: boolean; myRptExpOk: boolean;
  myRptQualOk: boolean; myRptTaxOk: boolean; myRptMinimumsOk: boolean;
  myRptPanelChecked: boolean; myWording: string;
};
const num = (v: number | null | undefined) =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
export function deriveMalaysia(profile: VisaProfile): MalaysiaDerived {
  const salary = num(profile.mySalaryRmMonthly);
  const known = salary !== null;
  const pay = salary ?? 0;
  const manuf = profile.myManufacturing ?? "unknown";
  const floor = manuf === "yes" ? 7000 : 5000;
  const needsSector = known && manuf === "unknown" && pay >= 5000 && pay < 7000;
  const salaryOk = known && pay >= floor && !needsSector;
  const category = !salaryOk ? null : pay >= 20000 ? "I" : pay >= 10000 ? "II" : "III";
  const gap = !known ? floor : pay < 5000 ? 5000 - pay : manuf === "yes" && pay < 7000 ? 7000 - pay : 0;
  const qual = profile.myQualification ?? (profile.education === "high_school" ? "unknown" : "degree");
  const needYears = qual === "degree" ? 3 : qual === "diploma" ? 5 : qual === "certificate" ? 7 : null;
  const exp = profile.yearsExperience ?? 0;
  const qualExpOk = needYears !== null && exp >= needYears;
  const qualGap = needYears === null ? 0 : Math.max(0, needYears - exp);
  const offer = Boolean(profile.hasJobOffer);
  const remote = num(profile.myRemoteIncomeUsdYearly);
  const remoteKnown = remote !== null;
  const inc = remote ?? 0;
  const tech = profile.myRemoteTech ?? "unknown";
  const threshold = tech === "tech" ? 36000 : 60000;
  const incomeOk = remoteKnown && inc >= threshold;
  const foreignOk = profile.myForeignEmployer === "yes";
  const contractOk = profile.myRemoteContract3Months === "yes";
  const ageOk = profile.age > 18;
  const rptSalaryOk = known && pay >= 15000;
  const epYears = num(profile.myEpYears);
  const rptEpOk = epYears !== null && epYears >= 3;
  const rptExpOk = exp >= 5;
  const rptQualOk = qual === "degree" || qual === "diploma" || qual === "certificate";
  const rptTaxOk = profile.myTax2Years === "yes";
  const wording =
    `Malaysia has no automatic PR from work passes. Employment Pass Category I is basic salary RM20,000/month or more, Category II RM10,000-19,999, Category III RM5,000-9,999 (manufacturing RM7,000-9,999), from 1 June 2026; allowances and bonus do not count, and your Malaysian employer applies. ` +
    (needsSector ? "Your salary is RM5,000-6,999 and manufacturing is unknown, so this needs a sector check before it can pass. " : "") +
    `DE Rantau remote pass from 1 December 2026 needs USD36,000/year for tech or USD60,000/year for non-tech, foreign employer/clients only, contract started 3+ months ago. ` +
    `Residence Pass-Talent (RP-T) is a conditional 10-year pass, not permanent residence; a panel decides. MM2H is info-only and not a work route for most people.`;
  return {
    myOfferOk: offer, mySalaryKnown: known, myManufacturingKnown: manuf !== "unknown",
    myEpCategory: category, myEpFloorRm: floor, myEpSalaryOk: salaryOk,
    myEpGapRm: gap, myEpNeedsSectorCheck: needsSector,
    myQualExpOk: qualExpOk, myQualExpGapYears: qualGap,
    myEpOk: offer && salaryOk && qualExpOk, myEmployerChecked: false,
    myRemoteKnown: remoteKnown, myRemoteThresholdUsd: threshold,
    myRemoteIncomeOk: incomeOk,
    myRemoteGapUsd: remoteKnown ? Math.max(0, threshold - inc) : threshold,
    myRemoteTechConditional: tech === "unknown" && remoteKnown && inc >= 36000 && inc < 60000,
    myForeignEmployerOk: foreignOk, myContractOk: contractOk, myAgeOk: ageOk,
    myDeRantauOk: incomeOk && foreignOk && contractOk && ageOk,
    myDeApprovalChecked: false,
    myRptSalaryOk: rptSalaryOk, myRptEpYearsOk: rptEpOk, myRptExpOk: rptExpOk,
    myRptQualOk: rptQualOk, myRptTaxOk: rptTaxOk,
    myRptMinimumsOk: rptSalaryOk && rptEpOk && rptExpOk && rptQualOk && rptTaxOk,
    myRptPanelChecked: false, myWording: wording,
  };
}
