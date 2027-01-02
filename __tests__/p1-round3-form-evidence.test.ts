import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "fs";
import path from "path";
import {
  FORM_DRAFT_KEY,
  NO_DONT_KNOW_FIELDS,
  parseFormDraft,
  parseQuickStartHandoff,
  serializeQuickStartHandoff,
  serializeFormDraft,
  validateCurrentQuestion,
} from "@/lib/form-draft";
import { evidenceExpiringWithin, isEvidenceEligible } from "@/lib/evidence";
import { SEEDABLE_COUNTRIES } from "@/lib/evidence-seed-registry";
import { NETHERLANDS_EVIDENCE } from "@/lib/netherlands-evidence-data";
import { NL_AMOUNTS_YEAR, netherlandsSalaryThreshold } from "@/lib/netherlands";

const root = process.cwd();
const read = (p: string) => readFileSync(path.join(root, p), "utf8");

describe("P1-3 empty answer cannot advance", () => {
  it("blocks empty needed answers with an easy message", () => {
    for (const id of ["nationality", "targetRegion", "age", "education", "yearsExperience", "fieldOfWork", "savingsUsd", "goalGroup"]) {
      const e = validateCurrentQuestion(id, {});
      expect(e, id).not.toBeNull();
      expect(e!.message.length, id).toBeGreaterThan(5);
    }
  });
  it("blocks bad numbers, allows good and optional-empty answers", () => {
    expect(validateCurrentQuestion("age", { age: "12" })).not.toBeNull();
    expect(validateCurrentQuestion("age", { age: "abc" })).not.toBeNull();
    expect(validateCurrentQuestion("age", { age: "29" })).toBeNull();
    expect(validateCurrentQuestion("savingsUsd", { savingsUsd: "-1" })).not.toBeNull();
    expect(validateCurrentQuestion("savingsUsd", { savingsUsd: "0" })).toBeNull();
    expect(validateCurrentQuestion("yearsExperience", { yearsExperience: "0" })).toBeNull();
    expect(validateCurrentQuestion("nlSalaryEurMonthly", {})).toBeNull();
    expect(validateCurrentQuestion("nlSalaryEurMonthly", { nlSalaryEurMonthly: "-5" })).not.toBeNull();
    expect(validateCurrentQuestion("hasJobOffer", {})).toBeNull();
    expect(validateCurrentQuestion("testScore", { englishTest: "ielts", testScore: "12" })).not.toBeNull();
    expect(validateCurrentQuestion("testScore", { englishTest: "ielts", testScore: "" })).toBeNull();
  });
  it("hides I don't know on needed questions", () => {
    expect(NO_DONT_KNOW_FIELDS).toEqual(expect.arrayContaining(["age", "savingsUsd", "yearsExperience"]));
    const form = read("app/form/page.tsx");
    expect(form).toContain("NO_DONT_KNOW_FIELDS");
    expect(form).toContain("validateCurrentQuestion");
  });
  it("shows a field error once, not banner plus inline", () => {
    const form = read("app/form/page.tsx");
    const show = form.slice(form.indexOf("function showFieldError"), form.indexOf("function fieldError"));
    expect(show).not.toContain("setError(e.message)");
    expect(show).toContain("setFieldErrors");
  });
});

describe("P1-4 draft survives refresh, QuickStart passes answers", () => {
  it("draft round-trips values, question and step; junk is rejected", () => {
    const raw = serializeFormDraft({
      values: { nationality: "Pakistan", age: "29", hasJobOffer: true, goal: "work" },
      step: 2, questionIdx: 4, guided: true,
    });
    expect(parseFormDraft(raw)).toEqual({
      values: { nationality: "Pakistan", age: "29", hasJobOffer: true, goal: "work" },
      step: 2, questionIdx: 4, guided: true,
    });
    expect(parseFormDraft(null)).toBeNull();
    expect(parseFormDraft("not json")).toBeNull();
    expect(parseFormDraft(JSON.stringify({ values: "x" }))).toBeNull();
    expect(FORM_DRAFT_KEY).toContain("draft");
  });
  it("form saves on change, restores on load, clears after successful submit", () => {
    const form = read("app/form/page.tsx");
    expect(form).toContain("localStorage.setItem(FORM_DRAFT_KEY");
    expect(form).toContain("localStorage.getItem(FORM_DRAFT_KEY");
    expect(form).toContain("localStorage.removeItem(FORM_DRAFT_KEY");
    expect(form).toContain("onChange={saveDraft}");
  });
  it("QuickStart degree/years/offer reach the form via session storage, bad values ignored", () => {
    expect(parseQuickStartHandoff(serializeQuickStartHandoff({ education: "master", years: 6, hasJobOffer: true })))
      .toEqual({ education: "master", yearsExperience: "6", hasJobOffer: true });
    expect(parseQuickStartHandoff('{"education":"hacker","years":999,"hasJobOffer":"yes"}'))
      .toEqual({});
    const qs = read("components/QuickStart.tsx");
    expect(qs).toContain("sessionStorage.setItem(QUICK_START_HANDOFF_KEY");
    expect(qs).not.toMatch(/education=\$\{|years=\$\{|offer=\$\{/);
    expect(read("app/form/page.tsx")).toContain("parseQuickStartHandoff");
  });
});

describe("P1-5 loading / error / 404 easy pages", () => {
  it("all three exist with easy next steps", () => {
    for (const f of ["app/loading.tsx", "app/error.tsx", "app/not-found.tsx"]) {
      expect(existsSync(path.join(root, f)), f).toBe(true);
    }
    expect(read("app/loading.tsx")).toMatch(/loading/i);
    const err = read("app/error.tsx");
    expect(err).toContain("Try again");
    expect(err).toContain("Home");
    expect(err).toContain("reset");
    const nf = read("app/not-found.tsx");
    expect(nf).toContain("Find my best country");
    expect(nf).toContain("Explore");
    expect(nf).toContain("/explore");
  });
});

describe("P1-6 evidence expiry honest gate", () => {
  it("Netherlands uses official IND 2027 amounts, verified 2 Jan 2027", () => {
    expect(NL_AMOUNTS_YEAR).toBe(2027);
    expect(netherlandsSalaryThreshold({ age: 30 }, false)).toBe(6168);
    expect(netherlandsSalaryThreshold({ age: 29 }, false)).toBe(4523);
    expect(netherlandsSalaryThreshold({ age: 40 }, true)).toBe(3241);
    const salary = NETHERLANDS_EVIDENCE.find((r) => r.source_id === "ind-nl-hsm-salary-2027");
    expect(salary?.effective_from).toBe("2027-01-01T00:00:00Z");
    expect(salary?.effective_until).toBe("2027-12-31T23:59:59Z");
    expect(salary?.content).toContain("6,168");
    expect(salary?.source_url).toBe("https://ind.nl/en/required-amounts-income-requirements");
    const blue = NETHERLANDS_EVIDENCE.find((r) => r.source_id === "ind-nl-blue-card-2027");
    expect(blue?.content).toContain("4,935");
    expect(blue?.effective_until).toBe("2027-12-31T23:59:59Z");
  });
  it("no UI/AI copy still sells expired 2026 NL amounts as current", () => {
    for (const f of ["app/form/page.tsx", "lib/country-pages.ts", "lib/rag.ts", "lib/regions.ts", "lib/compare.ts", "lib/netherlands.ts"]) {
      expect(read(f), f).not.toMatch(/5,942|4,357|3,122|4,754/);
    }
  });
  it("expired evidence is excluded; expiring in 30 days is flagged", () => {
    const now = new Date("2027-01-02T00:00:00Z");
    const base = {
      verification_status: "VERIFIED", human_reviewed_at: "2027-01-01T00:00:00Z",
      human_reviewed_by: "reviewer", authority_tier: 1,
      source_url: "https://ind.nl/en/required-amounts-income-requirements",
    };
    expect(isEvidenceEligible({ ...base, effective_until: "2026-12-31T23:59:59Z" } as never, now)).toBe(false);
    const rows = [
      { source_id: "soon", effective_until: "2027-01-20T00:00:00Z" },
      { source_id: "gone", effective_until: "2026-12-31T00:00:00Z" },
      { source_id: "later", effective_until: "2027-12-31T00:00:00Z" },
      { source_id: "undated", effective_until: null },
    ];
    expect(evidenceExpiringWithin(rows, 30, now).map((r) => r.source_id)).toEqual(["soon"]);
  });
  it("expired registry rows are named and excluded, never eligible (30-day warning)", () => {
    const now = new Date();
    const all = SEEDABLE_COUNTRIES.flatMap((c) => c.evidence);
    const soon = evidenceExpiringWithin(all, 30, now);
    if (soon.length) console.warn("Evidence expiring within 30 days:", soon.map((r) => r.source_id));
    const expired = all.filter(
      (r) => r.effective_until && new Date(r.effective_until).getTime() <= now.getTime(),
    );
    if (expired.length) console.warn("Expired evidence excluded by gate:", expired.map((r) => r.source_id));
    // Netherlands 2027 rows are current again.
    expect(expired.map((r) => r.source_id)).not.toContain("ind-nl-hsm-salary-2027");
    expect(expired.map((r) => r.source_id)).not.toContain("ind-nl-blue-card-2027");
    // Known unverified-2027 rows (official PT/KR pages still showed 2026 on
    // 2 Jan 2027): any NEW expiry must fail here loudly, not pass silently.
    const knownExpired = new Set([
      "moj-kr-e7-wage-notice-2025-406",
      "dr-pt-minimum-wage-2026",
      "mne-pt-means-subsistence-2026",
      "aima-pt-tech-visa",
      "aima-pt-d8-remote",
    ]);
    for (const row of expired) {
      expect(knownExpired.has(row.source_id), `new expired row ${row.source_id}`).toBe(true);
      expect(
        isEvidenceEligible(
          { ...row, verification_status: "VERIFIED", human_reviewed_at: now.toISOString(), human_reviewed_by: "reviewer" } as never,
          now,
        ),
        row.source_id,
      ).toBe(false);
    }
  });
});
