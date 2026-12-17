import type { Metadata } from "next";
import { SeedNetherlandsPanel } from "./SeedNetherlandsPanel";

export const metadata: Metadata = {
  title: "Seed Netherlands evidence (owner only)",
  robots: { index: false, follow: false },
};

export default function SeedNetherlandsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Seed Netherlands evidence
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Owner only. This page adds the 5 official IND (Netherlands government)
        evidence rows to the database so the full Netherlands check can score
        people. It runs on the server, where the keys already live — you do
        not need any production keys, and nothing secret is shown here.
      </p>
      <SeedNetherlandsPanel />
    </main>
  );
}
