import type { Metadata } from "next";
import { SEEDABLE_COUNTRIES } from "@/lib/evidence-seed-registry";
import { SeedEvidencePanel, type SeedCountryCard } from "./SeedEvidencePanel";

export const metadata: Metadata = {
  title: "Seed country evidence (owner only)",
  robots: { index: false, follow: false },
};

export default function SeedEvidencePage() {
  // Send only card summaries to the browser, not the evidence content.
  const countries: SeedCountryCard[] = SEEDABLE_COUNTRIES.map((country) => ({
    id: country.id,
    name: country.name,
    note: country.note,
    checkHref: country.checkHref,
    checkLabel: country.checkLabel,
    reviewedBy: country.reviewedBy,
    rowCount: country.evidence.length,
    sources: country.evidence.map((row) => ({
      sourceId: row.source_id,
      title: row.source_title,
      url: row.source_url,
      pathway: row.pathway,
    })),
  }));

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Seed country evidence
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Owner only, one page for every country. Sign in once with the owner
        account — your sign-in stays saved, so you do not sign in again for
        each country. Then click a country once to save its official rule
        records to the database, so its full check can score people. It runs
        on the server, where the keys already live — you do not need any
        production keys, and nothing secret is shown here. Clicking a country
        again is safe: the same records are updated, never duplicated.
      </p>
      <SeedEvidencePanel countries={countries} />
    </main>
  );
}
