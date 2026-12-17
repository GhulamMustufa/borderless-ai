import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Seed country evidence (owner only)",
  robots: { index: false, follow: false },
};

/** Old Netherlands-only link: seeding now lives on the all-countries page. */
export default function SeedNetherlandsPage() {
  redirect("/admin/seed-evidence");
}
