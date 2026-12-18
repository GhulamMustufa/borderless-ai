import type { EvidenceSeedRow } from "./evidence-seed-registry";

/**
 * Sweden evidence rows (official Migrationsverket sources), pure data.
 * Registered in lib/evidence-seed-registry.ts; owner seeds after merge,
 * and until then the full Sweden check fails closed ("not ready").
 * Researched 18 Dec 2026. Median salary resets every June and the Blue
 * Card threshold yearly around July — review and re-seed Jun/Jul 2027.
 * Fee note: work permit SEK 2,200 and EU Blue Card SEK 2,000 are listed
 * on two separate official fees pages; both are stated plainly.
 */

export const SWEDEN_EVIDENCE_REVIEWED_BY = "Ghulam Mustafa";

export const SWEDEN_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "mv-se-salary-requirement",
    authority_tier: 1,
    country: "Sweden",
    jurisdiction: "National",
    pathway: "Work Permit",
    claim_type: "salary_threshold",
    effective_from: "2026-06-16T00:00:00Z",
    effective_until: null,
    source_url: "https://www.migrationsverket.se/en/word-explanations/salary-requirements-for-a-work-permit.html",
    source_title: "Migrationsverket Salary requirements for a work permit",
    content: "Sweden work permit salary requirement from 1 June 2026: salary must be at least 90 percent of the Swedish median salary at the time of application. From 16 June 2026 the median is SEK 38,300/month, so the minimum is SEK 34,470/month. Exempt occupations and groups listed in the Aliens Ordinance (for example some IT operations/support technicians, systems administrators, network technicians, assistant nurses, childcare workers, welders and electricians, plus some former students/researchers and tech or life-science startup employees) use 75 percent = SEK 28,725/month. Never guess exemption from a job title; check the official list. Salary must also be in line with Swedish collective agreements or common practice in the profession, so meeting SEK 34,470 alone may not be enough. The median is published each June; check the current figure before applying.",
  },
  {
    source_id: "mv-se-new-rules-2026",
    authority_tier: 1,
    country: "Sweden",
    jurisdiction: "National",
    pathway: "Work Permit",
    claim_type: "eligibility_requirement",
    effective_from: "2026-06-01T00:00:00Z",
    effective_until: null,
    source_url: "https://www.migrationsverket.se/en/news/2026-06-01-new-rules-for-work-permits-now-apply.html",
    source_title: "Migrationsverket New rules for work permits 1 June 2026",
    content: "Sweden new work-permit rules from 1 June 2026 include the 90 percent median salary requirement (SEK 34,470/month from 16 June 2026, exempt groups SEK 28,725), comprehensive health insurance for stays of one year or less, and possible rejection for employer deficiencies such as crimes, sanctions, tax problems, or work-linked fees. Forest berry picker and personal assistant cannot get a work permit from 1 June 2026. EU Blue Card salary threshold did not change on 1 June 2026 (SEK 53,625/month) and the Blue Card permit period became a maximum of four years at a time. Rules changed several times in 2026; always check Migrationsverket for current rules.",
  },
  {
    source_id: "mv-se-how-it-works",
    authority_tier: 1,
    country: "Sweden",
    jurisdiction: "National",
    pathway: "Work Permit",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url: "https://www.migrationsverket.se/en/you-want-to-apply/work/employee-or-self-employed/employees/flikar/how-it-works.html",
    source_title: "Migrationsverket Work permit employees how it works",
    content: "Sweden employee work permit: a job offer and signed employment agreement are required before applying. The employer starts the application in the e-service, gives the relevant trade union an opportunity to comment on the terms, and the employee completes the application and pays the fee. The employer must take out health (medical), life, occupational injury, and occupational pension insurance at collective-agreement level by the start date. Permit is at most two years at a time and not longer than the contract or passport; it is tied to employer and occupation for the first two years, then to occupation. No degree requirement, English or Swedish test, age limit, or savings rule for the ordinary work permit. Spouse or partner and children under 18 can apply to accompany; adult family members are permitted to work, subject to maintenance requirements.",
  },
  {
    source_id: "mv-se-eu-blue-card",
    authority_tier: 1,
    country: "Sweden",
    jurisdiction: "National",
    pathway: "EU Blue Card",
    claim_type: "eligibility_requirement",
    effective_from: "2025-07-15T00:00:00Z",
    effective_until: null,
    source_url: "https://www.migrationsverket.se/en/employers/you-want-to-employ/employing-someone-from-outside-the-eu-eea/employment/eu-blue-cards.html",
    source_title: "Migrationsverket EU Blue Cards for employers",
    content: "Sweden EU Blue Card: highly qualified job with a signed employment agreement of at least six months; employer must advertise the vacancy for at least 10 days in Sweden/EU/EEA/Switzerland. Salary at least SEK 53,625/month (1.25 times the Swedish average gross salary, set 15 July 2025, unchanged 1 June 2026; resets yearly, check current figure). Qualification is higher education of at least about three years or at least five years of relevant professional experience. Terms must be at collective-agreement level and the employer must arrange medical, life, occupational injury, and occupational pension insurance. Permit maximum four years at a time from 1 June 2026. Permanent residence may be possible after three continuous years on a Blue Card (from 11 June 2026) or four years of work in seven years.",
  },
  {
    source_id: "mv-se-extension-pr",
    authority_tier: 1,
    country: "Sweden",
    jurisdiction: "National",
    pathway: "Permanent Residence",
    claim_type: "residence_path",
    effective_from: null,
    effective_until: null,
    source_url: "https://www.migrationsverket.se/en/employers/extending-a-permit/employees.html",
    source_title: "Migrationsverket Extending a permit employees permanent residence",
    content: "Sweden workers can still apply for permanent residence after working in Sweden with a work permit for at least four years in the past seven years, if they can support themselves and have lived a well-behaved life; apply together with an extension. EU Blue Card, research, and doctoral holders may qualify after three continuous years from 11 June 2026. Rules changed in 2026 for other groups: from 12 July 2026 protection-based permits and long-term-resident status no longer lead to a permanent permit in the same way, but the worker four-in-seven route remains stated on Migrationsverket employer pages at research time (18 December 2026). Nothing is promised; check current rules before planning.",
  },
  {
    source_id: "mv-se-fees",
    authority_tier: 1,
    country: "Sweden",
    jurisdiction: "National",
    pathway: "Work Permit",
    claim_type: "fee",
    effective_from: null,
    effective_until: null,
    source_url: "https://www.migrationsverket.se/en/lankade-moduler-engelska/arbeta/avgifter-arbetstillstand-en.html",
    source_title: "Migrationsverket Fees work permit",
    content: "Sweden fees checked 18 December 2026: ordinary employee work permit application fee SEK 2,200; adult family member SEK 1,500; child SEK 750; no refund if rejected. Separate official Migrationsverket fees page for EU Blue Card, ICT, and self-employed shows employees/self-employed SEK 2,000, adult family SEK 1,500, child SEK 750 (https://www.migrationsverket.se/en/lankade-moduler-engelska/arbeta/avgifter-eu-blakort-ict-egenforetagere-en.html). So the two routes have different listed fees: work permit SEK 2,200 and EU Blue Card SEK 2,000. Confirm the fee in the e-service when applying; never pay anyone for a job offer.",
  },
  {
    source_id: "mv-se-citizenship-2026",
    authority_tier: 1,
    country: "Sweden",
    jurisdiction: "National",
    pathway: "Citizenship",
    claim_type: "residence_path",
    effective_from: "2026-06-06T00:00:00Z",
    effective_until: null,
    source_url: "https://www.migrationsverket.se/en/news/2026-05-06-new-rules-for-swedish-citizenship-from-6-june-2026.html",
    source_title: "Migrationsverket New rules for Swedish citizenship 6 June 2026",
    content: "Swedish citizenship rules tightened from 6 June 2026: the general residence requirement is eight years (was five), with own income of about SEK 20,000/month before tax, Swedish language and society knowledge for ages 16 to 66 (tests phasing in from August 2026), good conduct including outside Sweden, and generally a permanent residence permit with some exemptions. Citizenship is never promised by a work permit or permanent residence; check Migrationsverket for the rules that apply when you apply.",
  },
];
