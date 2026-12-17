import { handleSeedEvidence } from "@/lib/admin-seed-evidence-handler";

export const dynamic = "force-dynamic";

/**
 * Legacy Netherlands-only endpoint, kept working: same owner gate and
 * idempotent upsert as POST /api/admin/seed-evidence { country: "netherlands" }.
 */
export async function POST(req: Request) {
  return handleSeedEvidence("netherlands", req);
}
