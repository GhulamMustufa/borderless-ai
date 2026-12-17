import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import {
  getSeedableCountry,
  isOwnerEmail,
} from "./evidence-seed-registry";
import { seedEvidenceCountry } from "./evidence-seed";

/**
 * Shared owner-only evidence seeding handler.
 *
 * Runs server-side where DATABASE_URL and OPENAI_API_KEY already exist, so
 * the owner never handles production keys. Signed out -> 401, signed in as
 * anyone else -> 403, unknown country -> 400 (checked only after the owner
 * gate, so signed-out callers cannot probe the registry). POST only; there
 * is no GET seeding. Idempotent: clicking twice updates the same rows,
 * never duplicates. Response carries counts and source ids only — no
 * secrets, no content.
 */
export async function handleSeedEvidence(countryId: unknown) {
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

  const country = getSeedableCountry(countryId);
  if (!country) {
    return NextResponse.json(
      { error: "Unknown country. Pick a country from the admin page." },
      { status: 400 },
    );
  }

  try {
    const { seeded, sourceIds } = await seedEvidenceCountry(country);
    return NextResponse.json({ ok: true, country: country.id, seeded, sourceIds });
  } catch (err) {
    console.error(`${country.name} evidence seeding failed:`, err);
    return NextResponse.json(
      {
        error: `Seeding failed. Nothing was changed for visitors; the ${country.name} check stays in its honest 'not ready' state. Try again, or check server logs.`,
      },
      { status: 500 },
    );
  }
}
