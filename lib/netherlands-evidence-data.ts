/**
 * Netherlands evidence rows (official IND sources), pure data (no server imports) shared by the
 * owner-only admin seed endpoint, the admin page, and
 * scripts/seed-netherlands-evidence.ts so they can never drift apart.
 *
 * Amounts are the 2026 IND amounts; re-seed after 1 January 2027.
 */

export const OWNER_EMAIL = "ghulammustafa.mf@gmail.com";
export const NETHERLANDS_EVIDENCE_REVIEWED_BY = "Ghulam Mustafa";

/** Pure owner check so the auth gate is unit-testable without Clerk. */
export function isOwnerEmail(email: string | null | undefined): boolean {
  return typeof email === "string" && email.trim().toLowerCase() === OWNER_EMAIL;
}

export type EvidenceSeedRow = {
  source_id: string;
  authority_tier: number;
  country: string;
  jurisdiction: string;
  pathway: string;
  claim_type: string;
  effective_from: string | null;
  effective_until: string | null;
  source_url: string;
  source_title: string;
  content: string;
};

export const NETHERLANDS_EVIDENCE: EvidenceSeedRow[] = [
  {
    source_id: "ind-nl-hsm-salary-2026",
    authority_tier: 1,
    country: "Netherlands",
    jurisdiction: "National",
    pathway: "Highly Skilled Migrant",
    claim_type: "salary_threshold",
    effective_from: "2026-01-01T00:00:00Z",
    effective_until: "2026-12-31T23:59:59Z",
    source_url: "https://ind.nl/en/required-amounts-income-requirements",
    source_title: "IND Required amounts income requirements 2026",
    content:
      "Netherlands Highly Skilled Migrant 2026 required salary, gross per month excluding holiday allowance: EUR 5,942 for age 30 or older, EUR 4,357 for younger than 30, and EUR 3,122 reduced salary criterion. The reduced criterion applies when applying during an orientation year, or within 3 years of graduation/doctoral defence/research end for people who had or meet the requirements for an orientation year. Holiday allowance, payment in kind, overtime and tips do not count toward the salary criterion. Required amounts change every year on 1 January; the amount on the application date counts.",
  },
  {
    source_id: "ind-nl-hsm-sponsor",
    authority_tier: 1,
    country: "Netherlands",
    jurisdiction: "National",
    pathway: "Highly Skilled Migrant",
    claim_type: "sponsor_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://ind.nl/en/about-us/background-articles/national-highly-skilled-migrant-scheme",
    source_title: "IND National highly skilled migrant scheme",
    content:
      "For the Netherlands Highly Skilled Migrant residence permit, the employer must be an IND recognised sponsor and only the employer applies, not the worker. There is no university degree requirement and no language test for this route, and no labour-market test. The salary must be in line with the market rate for similar jobs. The permit is valid for the contract length, maximum 5 years.",
  },
  {
    source_id: "ind-nl-orientation-year",
    authority_tier: 1,
    country: "Netherlands",
    jurisdiction: "National",
    pathway: "Orientation Year for Graduates",
    claim_type: "eligibility_requirement",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://ind.nl/en/residence-permits/work/residence-permit-for-orientation-year",
    source_title: "IND Residence permit for orientation year",
    content:
      "The Netherlands orientation year residence permit lasts 1 year, cannot be extended, and allows free work without a work permit. Apply within 3 years of completing an accredited bachelor's or master's at a Dutch institution, a Dutch post-master's of at least 10 months, Dutch PhD/research, an Erasmus Mundus Joint Master, or a master's/doctoral/post-master's at a designated foreign institution ranked top 200 in at least 2 of THE, QS or ShanghaiRanking. A foreign bachelor's alone does not count. The foreign-degree route also needs IELTS 6.0 or a comparable accepted English test, or a programme taught in English or Dutch. Foreign diplomas are evaluated by Nuffic.",
  },
  {
    source_id: "ind-nl-blue-card-2026",
    authority_tier: 1,
    country: "Netherlands",
    jurisdiction: "National",
    pathway: "EU Blue Card",
    claim_type: "salary_threshold",
    effective_from: "2026-01-01T00:00:00Z",
    effective_until: "2026-12-31T23:59:59Z",
    source_url: "https://ind.nl/en/required-amounts-income-requirements",
    source_title: "IND Required amounts income requirements 2026",
    content:
      "Netherlands European Blue Card 2026 required salary is EUR 5,942 gross per month excluding holiday allowance, with a reduced criterion of EUR 4,754 for graduates applying within 3 years of completing higher education. The Blue Card salary bar is therefore not lower than the Highly Skilled Migrant bar in 2026. A contract for a highly qualified job of at least 6 months is required and the employer does not need to be a recognised sponsor for the Blue Card.",
  },
  {
    source_id: "ind-nl-permanent-residence",
    authority_tier: 1,
    country: "Netherlands",
    jurisdiction: "National",
    pathway: "Highly Skilled Migrant",
    claim_type: "permanent_residence",
    effective_from: null,
    effective_until: null,
    source_url:
      "https://ind.nl/en/replace-extend-renew-and-change/permanent-residency/permanent-residence-permit",
    source_title: "IND Permanent residence permit",
    content:
      "Netherlands permanent residence generally needs a valid Dutch residence permit for at least 5 consecutive years with main residence in the Netherlands, a current permit for a non-temporary purpose, income requirements met, BRP registration, and the civic integration exam at least at Dutch level A2 or an exemption. Highly skilled migrants do not need Dutch to enter, but do need A2 for permanent residence.",
  },
];

