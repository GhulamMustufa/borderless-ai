import { handleSeedEvidence } from "@/lib/admin-seed-evidence-handler";

export const dynamic = "force-dynamic";

/**
 * Owner-only evidence seeding for any registered country.
 * Body: { "country": "netherlands" }. See lib/admin-seed-evidence-handler.ts.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    country?: unknown;
  } | null;
  return handleSeedEvidence(body?.country, req);
}
