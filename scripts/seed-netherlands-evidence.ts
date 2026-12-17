/**
 * Seed reviewed Netherlands evidence rows (official IND sources) from the CLI.
 *
 * Preferred path: sign in on the site as the owner and use
 * /admin/seed-netherlands — no production keys needed on your computer.
 * This script remains as a fallback and uses the exact same shared rows
 * and upsert (lib/netherlands-evidence.ts), so the two cannot drift.
 *
 * CLI use, ONLY after a human has checked each row against the IND pages:
 *   REVIEWED_BY="Your Name" npx tsx scripts/seed-netherlands-evidence.ts
 * Requires DATABASE_URL and OPENAI_API_KEY in the env.
 */
import { seedNetherlandsEvidence } from "../lib/netherlands-evidence";

const REVIEWED_BY = process.env.REVIEWED_BY;
if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is missing");
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing");
if (!REVIEWED_BY || !REVIEWED_BY.trim()) {
  throw new Error(
    "REVIEWED_BY is required: a human must check these rows against the IND pages first.",
  );
}

seedNetherlandsEvidence(REVIEWED_BY)
  .then(({ seeded }) => {
    console.log(`Seeded ${seeded} Netherlands evidence rows, reviewed by ${REVIEWED_BY}.`);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
