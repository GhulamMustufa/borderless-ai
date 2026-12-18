import type { EvidenceSeedRow } from "./evidence-seed-registry";

/**
 * Ireland evidence rows (official DETE enterprise.gov.ie and ISD
 * irishimmigration.ie sources), pure data. Registered in
 * lib/evidence-seed-registry.ts; owner seeds after merge, and until then
 * the full Ireland check fails closed ("not ready").
 *
 * Researched 18 Dec 2026. Salary bands from 1 March 2026 are indexed
 * yearly — review and re-seed Jan 2027, and when occupation lists change
 * (lists effective 13 May 2026 at research time).
 */

export const IRELAND_EVIDENCE_REVIEWED_BY = "Ghulam Mustafa";

export const IRELAND_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "dete-ie-critical-skills-permit",
    authority_tier: 1,
    country: "Ireland",
    jurisdiction: "National",
    pathway: "Critical Skills Employment Permit",
    claim_type: "eligibility_requirement",
    effective_from: "2026-03-01T00:00:00Z",
    effective_until: null,
    source_url:
      "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/critical-skills-employment-permit/critical-skills-employment-permits.html",
    source_title: "DETE Critical Skills Employment Permit",
    content:
      "Ireland Critical Skills Employment Permit (CSEP) needs a job offer of at least 2 years from a bona-fide employer based and trading in Ireland and registered with Revenue. No Labour Market Needs Test. Minimum annual remuneration from 1 March 2026 (before tax, bonuses excluded, standard 39-hour week): EUR 40,904 for an occupation on the Critical Skills Occupations List with a relevant degree or higher; EUR 36,848 if the relevant qualification was received within 12 months before applying; over EUR 68,911 for any occupation not on the Ineligible List, where no degree is needed but necessary experience is. Fee EUR 1,000, 90% refund if unsuccessful, and the employer may not deduct or recover the fee from the employee. Stay with the first employer at least 9 months. Spouse or partner can apply for immediate family reunification and gets Stamp 1G to work without a permit. Apply at least 12 weeks before the start date. No government English test, age limit, or savings rule in the permit criteria.",
  },
  {
    source_id: "dete-ie-general-permit",
    authority_tier: 1,
    country: "Ireland",
    jurisdiction: "National",
    pathway: "General Employment Permit",
    claim_type: "eligibility_requirement",
    effective_from: "2026-03-01T00:00:00Z",
    effective_until: null,
    source_url:
      "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/general-employment-permit/general-employment-permit.html",
    source_title: "DETE General Employment Permit",
    content:
      "Ireland General Employment Permit (GEP) covers all occupations unless on the Ineligible List; Critical Skills List occupations are also eligible. Initial permit up to 2 years, renewable up to a further 3 years; a 12-month contract can qualify. Minimum annual remuneration from 1 March 2026: EUR 36,605 general (39-hour week, EUR 18.05/hour); EUR 34,009 with a relevant degree from an Irish third-level college within the previous 12 months; EUR 32,691 only for named roles (horticulture worker, meat processor operative, health care assistant, home support worker, minimum EUR 16.12/hour). Labour Market Needs Test required in most cases: employer advertises on JobsIreland/EURES and a second online platform for at least 28 continuous days before applying; waived for Critical Skills List occupations, salary at or above EUR 68,911 eligible jobs, and some other cases. Fees: new EUR 500 (up to 6 months) or EUR 1,000 (6-24 months), 90% refund if unsuccessful, employer cannot recover the fee from the employee. Employer rules for both permits: registered with Revenue, trading in Ireland, direct employment, and the 50:50 rule (at least 50% of employees EEA nationals, limited waivers).",
  },
  {
    source_id: "dete-ie-critical-skills-list",
    authority_tier: 1,
    country: "Ireland",
    jurisdiction: "National",
    pathway: "Critical Skills Employment Permit",
    claim_type: "occupation_list",
    effective_from: "2026-05-13T00:00:00Z",
    effective_until: null,
    source_url:
      "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/employment-permit-eligibility/highly-skilled-eligible-occupations-list/critical%20skills%20occupations%20list.html",
    source_title: "DETE Critical Skills Occupations List",
    content:
      "Ireland Critical Skills Occupations List (effective 13 May 2026) names the occupations eligible for the Critical Skills Employment Permit at the EUR 40,904 band (EUR 36,848 for recent graduates) with a relevant degree. It is SOC 2010 based, and a broad job category is not enough: many entries list specific skills under Employments with Specific Skills, and without that specialism the job may not be eligible. Examples include ICT professionals, engineering professionals, medical practitioners, registered nurses, pharmacists, and chemical and physical scientists. Never guess list status from a job title alone — check the exact job and specialism on the official list. Lists are reviewed periodically and change.",
  },
  {
    source_id: "dete-ie-ineligible-list",
    authority_tier: 1,
    country: "Ireland",
    jurisdiction: "National",
    pathway: "General Employment Permit",
    claim_type: "occupation_list",
    effective_from: "2026-05-13T00:00:00Z",
    effective_until: null,
    source_url:
      "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/employment-permit-eligibility/ineligible-categories-of-employment/ineligible%20list%20of%20occupations%20.html",
    source_title: "DETE Ineligible List of Occupations",
    content:
      "Ireland Ineligible List of Occupations (effective 13 May 2026): no employment permit is granted for these occupations, regardless of salary, for either the Critical Skills or General Employment Permit. Examples include many hospitality and retail manager roles, shopkeepers, counsellors, and youth workers. Limited quota exceptions exist for some General permit roles; quotas are not scored in this checker, so check the official list and latest updates before relying on a quota role. Always check both the Critical Skills list and the Ineligible list for the exact job.",
  },
  {
    source_id: "dete-ie-mar-thresholds-2026",
    authority_tier: 1,
    country: "Ireland",
    jurisdiction: "National",
    pathway: "Critical Skills Employment Permit",
    claim_type: "salary_threshold",
    effective_from: "2026-03-01T00:00:00Z",
    effective_until: null,
    source_url:
      "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/economic-migration-policy/minimum-annual-remuneration/minimum-annual-remuneration-mar-thresholds.html",
    source_title: "DETE Minimum Annual Remuneration thresholds",
    content:
      "Ireland employment permit minimum annual remuneration (MAR) thresholds rose from 1 March 2026 under the DETE roadmap announced 2 December 2025, and thresholds are indexed yearly, so 2026 figures must be re-checked for 2027. Important small difference between official pages: the Critical Skills permit page and the December 2025 announcement say EUR 40,904 and EUR 36,848, while the MAR summary table shows EUR 40,909 and EUR 36,849. This checker uses EUR 40,904 and EUR 36,848; if a salary is within a few euro of the band, confirm the exact figure on the official DETE page before applying. Remuneration is basic salary plus health-insurance payments to a registered insurer; bonuses do not count.",
  },
  {
    source_id: "isd-ie-stamps-stamp4",
    authority_tier: 1,
    country: "Ireland",
    jurisdiction: "National",
    pathway: "Stamp 4",
    claim_type: "residence_path",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.irishimmigration.ie/registering-your-immigration-permission/information-on-registering/immigration-permission-stamps/",
    source_title: "ISD Immigration permission stamps",
    content:
      "Ireland immigration stamps: employment permit holders register Stamp 1 permission. A spouse or partner granted family reunification registers Stamp 1G and may work without an employment permit (Critical Skills spouses can apply immediately; General permit spouses since 15 May 2024, under family reunification policy conditions, not immediate or automatic). Stamp 4 lets a person live and work in Ireland without an employment permit: eligible after 21 months employment on a Critical Skills Employment Permit, or 57 months on a General Employment Permit, with good character and compliance with conditions. Long-term residence can be applied for after 60 months residency permission. Stamp 4 is not called permanent residence and no grant is promised. An Irish permit does not give the right to live or work in other EU or Schengen countries.",
  },
  {
    source_id: "isd-ie-naturalisation",
    authority_tier: 1,
    country: "Ireland",
    jurisdiction: "National",
    pathway: "Citizenship by naturalisation",
    claim_type: "residence_path",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.irishimmigration.ie/how-to-become-a-citizen/become-an-irish-citizen-by%20-naturalisation",
    source_title: "ISD Become an Irish citizen by naturalisation",
    content:
      "Ireland citizenship by naturalisation generally needs 5 years reckonable residence (1,825 or 1,826 days, including a continuous final year with limited absences, and 4 years in the prior 8). Stamp 1, Stamp 1G (spouse or graduate), Stamp 4, and Stamp 5 time is reckonable; Stamp 2 student time is not. Naturalisation is discretionary: a person may apply after meeting the residence rules, and approval is never guaranteed. Most applications are processed within about 12 months according to ISD. Ireland is not in Schengen and an Irish permit is not EU free movement.",
  },
];
