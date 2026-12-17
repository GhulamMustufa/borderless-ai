import { Pool } from "pg";
import crypto from "crypto";

/**
 * Seed reviewed Netherlands evidence rows (official IND sources).
 *
 * The full Netherlands check fails closed until these rows exist in the
 * production database, because scoring requires VERIFIED, human-reviewed
 * evidence. Run this ONLY after a human has checked each content string
 * against the linked IND page:
 *
 *   REVIEWED_BY="Your Name" npx tsx scripts/seed-netherlands-evidence.ts
 *
 * Requires DATABASE_URL and OPENAI_API_KEY (for embeddings) in the env.
 * Amounts are the 2026 IND amounts; re-seed after 1 January 2027.
 */
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const DATABASE_URL = process.env.DATABASE_URL;
const REVIEWED_BY = process.env.REVIEWED_BY;

if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is missing");
if (!DATABASE_URL) throw new Error("DATABASE_URL missing");
if (!REVIEWED_BY || !REVIEWED_BY.trim()) {
  throw new Error(
    "REVIEWED_BY is required: a human must check these rows against the IND pages first.",
  );
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
});

const EVIDENCE = [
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

async function generateEmbedding(text: string): Promise<number[]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ input: text, model: "text-embedding-3-small" }),
  });
  if (!res.ok) throw new Error(`OpenAI API error: ${await res.text()}`);
  const data = await res.json();
  return data.data[0].embedding;
}

async function seed() {
  for (const item of EVIDENCE) {
    console.log(`Processing: ${item.source_id}...`);
    const contentHash = crypto.createHash("sha256").update(item.content).digest("hex");
    const embedding = await generateEmbedding(item.content);
    await pool.query(
      `INSERT INTO immigration_evidence
        (source_id, authority_tier, country, jurisdiction, pathway, claim_type,
         effective_from, effective_until, source_url, source_title,
         verification_status, human_reviewed_at, human_reviewed_by,
         content, content_hash, embedding)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'VERIFIED',NOW(),$11,$12,$13,$14)
       ON CONFLICT (source_id) DO UPDATE SET
        authority_tier = EXCLUDED.authority_tier,
        country = EXCLUDED.country,
        jurisdiction = EXCLUDED.jurisdiction,
        pathway = EXCLUDED.pathway,
        claim_type = EXCLUDED.claim_type,
        effective_from = EXCLUDED.effective_from,
        effective_until = EXCLUDED.effective_until,
        source_url = EXCLUDED.source_url,
        source_title = EXCLUDED.source_title,
        verification_status = 'VERIFIED',
        human_reviewed_at = NOW(),
        human_reviewed_by = EXCLUDED.human_reviewed_by,
        content = EXCLUDED.content,
        content_hash = EXCLUDED.content_hash,
        embedding = EXCLUDED.embedding,
        updated_at = NOW()`,
      [
        item.source_id,
        item.authority_tier,
        item.country,
        item.jurisdiction,
        item.pathway,
        item.claim_type,
        item.effective_from,
        item.effective_until,
        item.source_url,
        item.source_title,
        REVIEWED_BY,
        item.content,
        contentHash,
        `[${embedding.join(",")}]`,
      ],
    );
  }
  console.log(`Seeded ${EVIDENCE.length} Netherlands evidence rows, reviewed by ${REVIEWED_BY}.`);
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
