import type { EvidenceSeedRow } from "./evidence-seed-registry";

/**
 * New Zealand evidence rows (official Immigration New Zealand sources),
 * pure data (no server imports). Registered in lib/evidence-seed-registry.ts,
 * which the owner-only admin page (/admin/seed-evidence), API route and
 * tests all read, so they can never drift apart.
 *
 * Researched 17 Dec 2026, key thresholds re-verified on INZ 18 Dec 2026.
 * SMC wage threshold NZD $35.00/hour from 9 March 2026; it updates yearly,
 * and Green List roles/rates change — re-check and re-seed when INZ updates.
 */

export const NEW_ZEALAND_EVIDENCE_REVIEWED_BY = "Ghulam Mustafa";

export const NEW_ZEALAND_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "inz-nz-smc-resident-visa",
    authority_tier: 1,
    country: "New Zealand",
    jurisdiction: "National",
    pathway: "Skilled Migrant Category Resident Visa",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.immigration.govt.nz/visas/skilled-migrant-category-resident-visa/",
    source_title: "INZ Skilled Migrant Category Resident Visa",
    content:
      "New Zealand Skilled Migrant Category (SMC) Resident Visa points-based pathway needs 6 skilled resident points: 3 to 6 points from ONE category (qualification, New Zealand occupational registration, or income), topped up with 1 to 3 points for skilled work experience in New Zealand (1 year = 1, 1.5 years = 2, 2 years = 3). Overseas qualification points (IQA from NZQA needed unless exempt): Bachelor's 4, Master's 5 (a bachelor's degree is also required), Honours/Postgraduate Diploma/Certificate 4, Doctoral 6. New Zealand qualifications: Bachelor's 5, Master's 6 if at least 30 weeks full-time study plus a bachelor's degree, Doctoral 6. Income points: pay at 1.5 times the SMC wage threshold = 3, 2 times = 4, 3 times = 6. Overseas work experience gives no SMC points, and work on an India Iconic or India Skilled Work Visa does not count. All SMC pathways need age 55 or younger, a skilled job or job offer with an INZ-accredited employer (full-time 30+ hours a week, permanent or fixed-term 12+ months, or contract 6+ months), and English, health and character requirements. The Expression of Interest is free; if invited, apply within 4 months.",
  },
  {
    source_id: "inz-nz-smc-wage-threshold-2026",
    authority_tier: 1,
    country: "New Zealand",
    jurisdiction: "National",
    pathway: "Skilled Migrant Category Resident Visa",
    claim_type: "salary_threshold",
    effective_from: "2026-03-09T00:00:00Z",
    effective_until: null,
    source_url:
      "https://www.immigration.govt.nz/live/resident-visas-to-live-in-new-zealand/skilled-residence-pathways-in-new-zealand/skilled-migrant-category-pathway-to-residence/pay-rates-for-the-skilled-migrant-category-resident-visa/",
    source_title: "INZ Pay rates for the Skilled Migrant Category Resident Visa",
    content:
      "The New Zealand SMC wage threshold is NZD $35.00 an hour from 9 March 2026 for ANZSCO skill level 1 to 3 jobs. Multiples: 1.5 times = NZD $52.50 an hour (3 income points, and the minimum for ANZSCO level 4 to 5 jobs), 2 times = NZD $70.00 an hour (4 income points), 3 times = NZD $105.00 an hour (6 income points). The threshold that applies to a person can be locked in from when their New Zealand skilled work experience started counting, with timeframe and grace-period rules, so check the official page for which rate applies. The threshold updates yearly with the median wage.",
  },
  {
    source_id: "inz-nz-straight-to-residence",
    authority_tier: 1,
    country: "New Zealand",
    jurisdiction: "National",
    pathway: "Straight to Residence Visa (Green List Tier 1)",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url: "https://www.immigration.govt.nz/visas/straight-to-residence-visa/",
    source_title: "INZ Straight to Residence Visa",
    content:
      "New Zealand Straight to Residence Visa is for people with a job or job offer in a Green List Tier 1 role with an INZ-accredited employer. The job must be full-time, permanent or fixed-term for at least 12 months, or a contract of at least 6 months. Pay must be at least the rate specified for that Green List role, or NZD $35.00 an hour if no rate is specified; some roles specify higher pay, registration or qualification, so check the exact role on the Green List. Age must be 55 or younger, with English, health and character requirements. No prior New Zealand work experience is needed. Contractors whose role has a contract wage threshold need 10 years of relevant experience. Never guess a Green List tier from a job title alone — check the exact occupation on the official Green List.",
  },
  {
    source_id: "inz-nz-work-to-residence",
    authority_tier: 1,
    country: "New Zealand",
    jurisdiction: "National",
    pathway: "Work to Residence Visa (Green List Tier 2)",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url: "https://www.immigration.govt.nz/visas/work-to-residence-visa/",
    source_title: "INZ Work to Residence Visa",
    content:
      "New Zealand Work to Residence Visa is for Green List Tier 2 roles. The person must have worked full-time in New Zealand in a Tier 2 role for 24 months within the 30 months before applying, on a work visa throughout, paid at or above the required rate when the work started counting. They must also have a current Tier 2 job or job offer with an INZ-accredited employer, permanent or fixed-term for at least 12 months. Age 55 or younger, with English, health and character requirements. This is not an offshore entry route by itself — people normally enter on an Accredited Employer Work Visa first.",
  },
  {
    source_id: "inz-nz-aewv-suitably-qualified",
    authority_tier: 1,
    country: "New Zealand",
    jurisdiction: "National",
    pathway: "Accredited Employer Work Visa",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.immigration.govt.nz/work/for-employers/getting-accreditation-or-approval-to-hire/employer-accreditation-for-the-aewv/recruiting-and-supporting-a-migrant-to-apply-for-an-aewv-process-steps/check-if-a-migrant-applicant-is-suitably-qualified-for-an-aewv/",
    source_title: "INZ Check if a migrant applicant is suitably qualified for an AEWV",
    content:
      "For the New Zealand Accredited Employer Work Visa (AEWV), the employer must be INZ-accredited and pass a Job Check for the exact role before the worker applies — a job offer is mandatory, there is no AEWV without a New Zealand job. The worker must meet ONE minimum-skills option: a Green List job and its requirements; a job paying at least NZD $70.00 an hour; at least 2 years of relevant work experience; or a relevant qualification at Level 4 or above on the NZQCF (a bachelor's degree or higher counts as relevant for any job). The job must be full-time, at least 30 hours a week. Employers and agents must not charge the worker recruitment costs — never pay anyone for a job offer.",
  },
  {
    source_id: "inz-nz-english-skilled-residence",
    authority_tier: 1,
    country: "New Zealand",
    jurisdiction: "National",
    pathway: "Skilled Migrant Category Resident Visa",
    claim_type: "english_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.immigration.govt.nz/process-to-apply/applying-for-a-visa/providing-evidence-and-documents-to-support-your-visa-application/english-language-requirements/english-language-requirements-for-skilled-residence-visas/",
    source_title: "INZ English language requirements for skilled residence visas",
    content:
      "For New Zealand skilled residence visas, the principal applicant needs IELTS overall 6.5 or more, or an accepted equivalent such as TOEFL iBT 79 or more, PTE Academic 58 or more, or Cambridge B2 First 176 or more, from an in-person test centre, with the result no more than 2 years old (5 years if the person holds eligible occupational registration). Citizenship or study exemptions exist only for listed English-speaking countries — degrees from Pakistan or India do not exempt the applicant. The principal applicant cannot buy English lessons instead of meeting the score.",
  },
  {
    source_id: "inz-nz-fees-guide-2026",
    authority_tier: 1,
    country: "New Zealand",
    jurisdiction: "National",
    pathway: "Skilled Migrant Category Resident Visa",
    claim_type: "fees",
    effective_from: "2026-05-01T00:00:00Z",
    effective_until: null,
    source_url:
      "https://www.immigration.govt.nz/assets/inz/documents/forms-and-guides/Fees-Guide-INZ-1028.pdf",
    source_title: "INZ Fees Guide INZ 1028 (May 2026)",
    content:
      "New Zealand fees from the official Fees Guide INZ 1028, May 2026: Skilled Residence visas (Skilled Migrant Category, Straight to Residence, Work to Residence) cost NZD $6,450 in total for most applicants (NZD $2,880 fee plus NZD $3,570 immigration levy; Pacific band NZD $5,430). The SMC Expression of Interest is free. The Accredited Employer Work Visa costs NZD $1,540 (NZD $480 fee plus NZD $1,060 levy); the employer pays accreditation and Job Check costs separately. Extra costs such as IQA, English tests, medicals, police certificates and translations are not included. Fees change — check the current Fees Guide before applying. A resident visa lets a person live, work and study in New Zealand indefinitely, with travel conditions that expire 2 years after first arrival as a resident; a Permanent Resident Visa may be possible after holding a resident visa for 2 years in a row if conditions are met, and citizenship may be possible after 5 years living in New Zealand as a resident — check govt.nz, nothing is promised.",
  },
];
