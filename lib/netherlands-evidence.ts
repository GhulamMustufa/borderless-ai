import crypto from "crypto";
import { db } from "./db";
import { getEmbedding } from "./evidence";
import {
  NETHERLANDS_EVIDENCE,
  NETHERLANDS_EVIDENCE_REVIEWED_BY,
} from "./netherlands-evidence-data";

/**
 * Idempotent upsert of the Netherlands evidence rows. Safe to run twice:
 * rows conflict on source_id and are updated in place, never duplicated.
 * Embeddings are generated server-side; no keys ever reach the browser.
 */
export async function seedNetherlandsEvidence(
  reviewedBy: string = NETHERLANDS_EVIDENCE_REVIEWED_BY,
): Promise<{ seeded: number; sourceIds: string[] }> {
  const sourceIds: string[] = [];
  for (const item of NETHERLANDS_EVIDENCE) {
    const contentHash = crypto.createHash("sha256").update(item.content).digest("hex");
    const embedding = await getEmbedding(item.content);
    await db.query(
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
        reviewedBy,
        item.content,
        contentHash,
        `[${embedding.join(",")}]`,
      ],
    );
    sourceIds.push(item.source_id);
  }
  return { seeded: sourceIds.length, sourceIds };
}
