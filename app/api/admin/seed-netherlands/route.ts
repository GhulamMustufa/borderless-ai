import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { isOwnerEmail } from "@/lib/netherlands-evidence-data";
import { seedNetherlandsEvidence } from "@/lib/netherlands-evidence";

export const dynamic = "force-dynamic";

/**
 * Owner-only Netherlands evidence seeding.
 *
 * Runs server-side where DATABASE_URL and OPENAI_API_KEY already exist,
 * so the owner never handles production keys. Signed out -> 401,
 * signed in as anyone else -> 403. POST only; there is no GET seeding.
 * Idempotent: clicking twice updates the same 5 rows, never duplicates.
 * Response carries counts and source ids only — no secrets, no content.
 */
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const user = await currentUser();
  const primaryEmail =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    null;

  if (!isOwnerEmail(primaryEmail)) {
    return NextResponse.json(
      { error: "This action is only for the site owner." },
      { status: 403 },
    );
  }

  try {
    const { seeded, sourceIds } = await seedNetherlandsEvidence();
    return NextResponse.json({ ok: true, seeded, sourceIds });
  } catch (err) {
    console.error("Netherlands evidence seeding failed:", err);
    return NextResponse.json(
      {
        error:
          "Seeding failed. Nothing was changed for visitors; the Netherlands check stays in its honest 'not ready' state. Try again, or check server logs.",
      },
      { status: 500 },
    );
  }
}
