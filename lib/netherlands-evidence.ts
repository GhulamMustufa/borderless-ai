import { getSeedableCountry } from "./evidence-seed-registry";
import { seedEvidenceCountry } from "./evidence-seed";

/**
 * Netherlands wrapper kept for scripts/seed-netherlands-evidence.ts.
 * The generic upsert lives in lib/evidence-seed.ts.
 */
export async function seedNetherlandsEvidence(
  reviewedBy?: string,
): Promise<{ seeded: number; sourceIds: string[] }> {
  const country = getSeedableCountry("netherlands");
  if (!country) throw new Error("Netherlands is missing from the seed registry.");
  return seedEvidenceCountry(country, reviewedBy);
}
