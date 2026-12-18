import {
  NETHERLANDS_EVIDENCE,
  NETHERLANDS_EVIDENCE_REVIEWED_BY,
} from "./netherlands-evidence-data";
import {
  AUSTRALIA_EVIDENCE,
  CANADA_EVIDENCE,
  GERMANY_EVIDENCE,
  LIVE_COUNTRIES_EVIDENCE_REVIEWED_BY,
  UK_EVIDENCE,
  USA_EVIDENCE,
} from "./live-countries-evidence-data";
import {
  NEW_ZEALAND_EVIDENCE,
  NEW_ZEALAND_EVIDENCE_REVIEWED_BY,
} from "./new-zealand-evidence-data";
import {
  IRELAND_EVIDENCE,
  IRELAND_EVIDENCE_REVIEWED_BY,
} from "./ireland-evidence-data";
import {
  SWEDEN_EVIDENCE,
  SWEDEN_EVIDENCE_REVIEWED_BY,
} from "./sweden-evidence-data";
import { UAE_EVIDENCE, UAE_EVIDENCE_REVIEWED_BY } from "./uae-evidence-data";
import { SPAIN_EVIDENCE, SPAIN_EVIDENCE_REVIEWED_BY } from "./spain-evidence-data";
import { JAPAN_EVIDENCE, JAPAN_EVIDENCE_REVIEWED_BY } from "./japan-evidence-data";
import { SINGAPORE_EVIDENCE, SINGAPORE_EVIDENCE_REVIEWED_BY } from "./singapore-evidence-data";
import { MALAYSIA_EVIDENCE, MALAYSIA_EVIDENCE_REVIEWED_BY } from "./malaysia-evidence-data";
import { SOUTH_KOREA_EVIDENCE, SOUTH_KOREA_EVIDENCE_REVIEWED_BY } from "./south-korea-evidence-data";
import { PORTUGAL_EVIDENCE, PORTUGAL_EVIDENCE_REVIEWED_BY } from "./portugal-evidence-data";

/**
 * Registry of countries whose official evidence rows can be seeded from the
 * owner-only admin page (/admin/seed-evidence).
 *
 * Pure data (no server imports) so the admin page, API route, CLI scripts
 * and tests all read the same list and can never drift apart.
 *
 * Adding a future country = add its reviewed evidence rows (a data module
 * like lib/netherlands-evidence-data.ts) plus ONE entry below. Nothing else
 * needs to change: the page renders a card per entry and the API seeds by id.
 */

export const OWNER_EMAIL = "ghulammustafa.mf@gmail.com";

/** Pure owner check so the auth gate is unit-testable without Clerk. */
export function isOwnerEmail(email: string | null | undefined): boolean {
  return typeof email === "string" && email.trim().toLowerCase() === OWNER_EMAIL;
}

export type EvidenceSeedRow = {
  source_id: string;
  authority_tier: number;
  country: string;
  jurisdiction: string;
  pathway: string;
  claim_type: string;
  effective_from: string | null;
  effective_until: string | null;
  source_url: string;
  source_title: string;
  content: string;
};

export type EvidenceSeedCountry = {
  /** Stable id sent by the admin page, e.g. "netherlands". */
  id: string;
  /** Display name, e.g. "Netherlands". */
  name: string;
  /** Plain-words note shown on the country card. */
  note: string;
  /** Where to try the full check after seeding. */
  checkHref: string;
  checkLabel: string;
  /** Human who reviewed the rows against the official sources. */
  reviewedBy: string;
  evidence: EvidenceSeedRow[];
};

const RESEED_NOTE =
  "Official government summary row. After switching AI provider, click once to re-seed so search matches the new AI. Safe to click again.";

export const SEEDABLE_COUNTRIES: EvidenceSeedCountry[] = [
  {
    id: "canada",
    name: "Canada",
    note: RESEED_NOTE,
    checkHref: "/form?region=canada",
    checkLabel: "Check Canada chances",
    reviewedBy: LIVE_COUNTRIES_EVIDENCE_REVIEWED_BY,
    evidence: CANADA_EVIDENCE,
  },
  {
    id: "uk",
    name: "UK",
    note: RESEED_NOTE,
    checkHref: "/form?region=uk",
    checkLabel: "Check UK chances",
    reviewedBy: LIVE_COUNTRIES_EVIDENCE_REVIEWED_BY,
    evidence: UK_EVIDENCE,
  },
  {
    id: "germany",
    name: "Germany",
    note: RESEED_NOTE,
    checkHref: "/form?region=germany-nordics",
    checkLabel: "Check Germany chances",
    reviewedBy: LIVE_COUNTRIES_EVIDENCE_REVIEWED_BY,
    evidence: GERMANY_EVIDENCE,
  },
  {
    id: "usa",
    name: "USA",
    note: RESEED_NOTE,
    checkHref: "/form?region=usa",
    checkLabel: "Check USA chances",
    reviewedBy: LIVE_COUNTRIES_EVIDENCE_REVIEWED_BY,
    evidence: USA_EVIDENCE,
  },
  {
    id: "australia",
    name: "Australia",
    note: RESEED_NOTE,
    checkHref: "/form?region=australia",
    checkLabel: "Check Australia chances",
    reviewedBy: LIVE_COUNTRIES_EVIDENCE_REVIEWED_BY,
    evidence: AUSTRALIA_EVIDENCE,
  },
  {
    id: "netherlands",
    name: "Netherlands",
    note: "Official IND (Netherlands government) rows. After seeding, the full Netherlands check stops saying \u201cnot ready\u201d and scores normally.",
    checkHref: "/form?region=netherlands",
    checkLabel: "Check Netherlands chances",
    reviewedBy: NETHERLANDS_EVIDENCE_REVIEWED_BY,
    evidence: NETHERLANDS_EVIDENCE,
  },
  {
    id: "new-zealand",
    name: "New Zealand",
    note: "Official INZ (Immigration New Zealand) rows. After seeding, the full New Zealand check stops saying \u201cnot ready\u201d and scores normally.",
    checkHref: "/form?region=new-zealand",
    checkLabel: "Check New Zealand chances",
    reviewedBy: NEW_ZEALAND_EVIDENCE_REVIEWED_BY,
    evidence: NEW_ZEALAND_EVIDENCE,
  },
  {
    id: "ireland",
    name: "Ireland",
    note: "Official DETE + ISD (Ireland government) rows. After seeding, the full Ireland check stops saying \u201cnot ready\u201d and scores normally.",
    checkHref: "/form?region=ireland",
    checkLabel: "Check Ireland chances",
    reviewedBy: IRELAND_EVIDENCE_REVIEWED_BY,
    evidence: IRELAND_EVIDENCE,
  },
  {
    id: "sweden",
    name: "Sweden",
    note: "Official Migrationsverket (Sweden government) rows. After seeding, the full Sweden check stops saying \u201cnot ready\u201d and scores normally.",
    checkHref: "/form?region=sweden",
    checkLabel: "Check Sweden chances",
    reviewedBy: SWEDEN_EVIDENCE_REVIEWED_BY,
    evidence: SWEDEN_EVIDENCE,
  },
  {
    id: "uae",
    name: "UAE",
    note: "Official u.ae / ICP / GDRFA / MOFA / ADDED rows. After seeding, the full UAE check stops saying \u201cnot ready\u201d and scores normally. No PR.",
    checkHref: "/form?region=uae",
    checkLabel: "Check UAE chances",
    reviewedBy: UAE_EVIDENCE_REVIEWED_BY,
    evidence: UAE_EVIDENCE,
  },
  {
    id: "spain",
    name: "Spain",
    note: "Official UGE / BOE / INE rows. After seeding, the full Spain check stops saying \u201cnot ready\u201d and scores normally. PAC route info-only.",
    checkHref: "/form?region=spain",
    checkLabel: "Check Spain chances",
    reviewedBy: SPAIN_EVIDENCE_REVIEWED_BY,
    evidence: SPAIN_EVIDENCE,
  },
  {
    id: "japan",
    name: "Japan",
    note: "Official ISA / MOJ rows. After seeding, the full Japan check stops saying \u201cnot ready\u201d and scores normally. J-Find/J-Skip info-only.",
    checkHref: "/form?region=japan",
    checkLabel: "Check Japan chances",
    reviewedBy: JAPAN_EVIDENCE_REVIEWED_BY,
    evidence: JAPAN_EVIDENCE,
  },
  {
    id: "singapore",
    name: "Singapore",
    note: "Official MOM / ICA rows. After seeding, the full Singapore check stops saying \u201cnot ready\u201d and scores normally. COMPASS known points only; PR discretionary.",
    checkHref: "/form?region=singapore",
    checkLabel: "Check Singapore chances",
    reviewedBy: SINGAPORE_EVIDENCE_REVIEWED_BY,
    evidence: SINGAPORE_EVIDENCE,
  },
  {
    id: "malaysia",
    name: "Malaysia",
    note: "Official ESD / MIDA / MDEC / TalentCorp / MOTAC rows. After seeding, the full Malaysia check stops saying \u201cnot ready\u201d and scores normally. No automatic PR; RP-T conditional, MM2H info-only.",
    checkHref: "/form?region=malaysia",
    checkLabel: "Check Malaysia chances",
    reviewedBy: MALAYSIA_EVIDENCE_REVIEWED_BY,
    evidence: MALAYSIA_EVIDENCE,
  },
  {
    id: "south-korea",
    name: "South Korea",
    note: "Official MOJ / HiKorea / law.go.kr / Visa Portal / Work24 rows. After seeding, the full South Korea check stops saying \u201cnot ready\u201d and scores normally. E-7 wage floors expire 31 Dec 2026; review Jan 2027. E-7-4/F-2-R/D-10/E-9 info-only.",
    checkHref: "/form?region=south-korea",
    checkLabel: "Check South Korea chances",
    reviewedBy: SOUTH_KOREA_EVIDENCE_REVIEWED_BY,
    evidence: SOUTH_KOREA_EVIDENCE,
  },
  {
    id: "portugal",
    name: "Portugal",
    note: "Official AIMA / MNE / Diario da Republica / DGERT rows. After seeding, the full Portugal check stops saying \u201cnot ready\u201d and scores normally. Job-seeker suspended; D3 amber stale AIMA reference; review minimum wage + IAS every January.",
    checkHref: "/form?region=portugal",
    checkLabel: "Check Portugal chances",
    reviewedBy: PORTUGAL_EVIDENCE_REVIEWED_BY,
    evidence: PORTUGAL_EVIDENCE,
  },
];

/** Look up a seedable country by id; unknown/missing ids return undefined. */
export function getSeedableCountry(
  id: unknown,
): EvidenceSeedCountry | undefined {
  if (typeof id !== "string") return undefined;
  const wanted = id.trim().toLowerCase();
  return SEEDABLE_COUNTRIES.find((country) => country.id === wanted);
}
