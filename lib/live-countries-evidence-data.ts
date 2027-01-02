import type { EvidenceSeedRow } from "./evidence-seed-registry";

/**
 * Evidence rows for the 5 countries that were live before Netherlands,
 * added in PR 10 so the owner can re-seed every country into the Gemini
 * embedding space from /admin/seed-evidence after switching AI provider.
 * Stored OpenAI vectors and Gemini query vectors are not comparable.
 *
 * Content rule: only summaries already in this repo (data/pathways.json
 * requirements + lib/country-pages.ts official links). No new thresholds,
 * fees, or dates were invented here. Each row points at the official
 * government page, and the text says to check that page for current rules.
 * These rows are thinner than a full legal summary; scoring still fails
 * closed when no reviewed evidence matches.
 */

export const LIVE_COUNTRIES_EVIDENCE_REVIEWED_BY = "Ghulam Mustafa";

const CHECK_OFFICIAL =
  "This is a short checker summary, not the full law. Always check the official government page for the current rules before applying or paying any fees.";

export const CANADA_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "ircc-ca-express-entry-fsw-summary",
    authority_tier: 2,
    country: "Canada",
    jurisdiction: "National",
    pathway: "Express Entry (FSW / CEC)",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/federal-skilled-workers.html",
    source_title: "IRCC Federal Skilled Worker eligibility (official)",
    content:
      "Canada Express Entry is a points-based route favouring workers with strong English scores and university degrees. Checker summary of the main requirements: at least 1 year of continuous skilled work experience; good English test score (IELTS 6.0+ or TOEFL 72+ in checker data, higher scores earn more points); bachelor's degree or higher, with master's or PhD helping more; bank savings proof (around $10,000+ USD in checker data) unless you already have a Canadian job; younger age (20 to 29) and work in tech, engineering, science, or healthcare help the score. " +
      CHECK_OFFICIAL,
  },
];

export const UK_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "govuk-uk-skilled-worker-summary",
    authority_tier: 2,
    country: "United Kingdom",
    jurisdiction: "National",
    pathway: "Skilled Worker Visa",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url: "https://www.gov.uk/skilled-worker-visa",
    source_title: "GOV.UK Skilled Worker visa (official)",
    content:
      "UK Skilled Worker Visa is a work visa requiring a job offer from an approved UK employer and minimum pay. Checker summary of the main requirements: you must have a job offer and sponsor code from an approved UK employer; the job must pay at least the UK minimum salary rule (£38,700/year in checker data, sometimes less if under 26 or in a shortage role); and you need at least a basic English test score (IELTS 4.0+ or TOEFL 42+ in checker data). Without an approved sponsor job offer this route is blocked. " +
      CHECK_OFFICIAL,
  },
];

export const USA_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "uscis-us-h1b-summary",
    authority_tier: 2,
    country: "United States",
    jurisdiction: "National",
    pathway: "H-1B Specialty Occupation",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations",
    source_title: "USCIS H-1B Specialty Occupations (official)",
    content:
      "USA H-1B Specialty Occupation is a work visa where a US employer sponsors you for a specialized job needing a degree. Checker summary of the main requirements: a job offer from a US employer willing to sponsor your H-1B visa, and at least a bachelor's degree in a matching field. Without a sponsoring US employer this route is blocked. " +
      CHECK_OFFICIAL,
  },
];

export const AUSTRALIA_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "homeaffairs-au-189-summary",
    authority_tier: 2,
    country: "Australia",
    jurisdiction: "National",
    pathway: "Skilled Independent Visa (Subclass 189)",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189",
    source_title: "Australia Home Affairs Skilled Independent 189 (official)",
    content:
      "Australia Skilled Independent Visa (Subclass 189) is a points-based permanent visa for invited workers whose skills Australia needs. Checker summary of the main requirements: English test score IELTS 6.0+ or TOEFL 72+ in checker data (IELTS 5.5 does not pass this checker rule) and age under 45 years are hard rules; a bachelor's degree or higher, at least 3 years of skilled work experience, and a skilled job in tech, engineering, science, or healthcare earn the rest of the checker score, so English and age alone are not enough for a strong Australia score in this checker. This checker scores Australia only; it does not promise a separate New Zealand score. " +
      CHECK_OFFICIAL,
  },
];

export const GERMANY_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "bamf-de-blue-card-summary",
    authority_tier: 2,
    country: "Germany",
    jurisdiction: "National",
    pathway: "EU Blue Card",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://www.bamf.de/EN/Themen/MigrationAufenthalt/ZuwandererDrittstaaten/Migrathek/BlaueKarteEU/blauekarteeu-node.html",
    source_title: "BAMF EU Blue Card Germany (official)",
    content:
      "Germany EU Blue Card is a work and residence visa for university graduates from outside the EU with a skilled job offer. Checker summary of the main requirements: a recognized university degree, and a signed job contract or formal job offer in Germany. Without a German job offer this route is blocked. " +
      CHECK_OFFICIAL,
  },
];
