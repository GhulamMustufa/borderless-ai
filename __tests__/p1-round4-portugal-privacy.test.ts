import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";
import { derivePortugal } from "@/lib/portugal";
import {
  FORM_DRAFT_MAX_AGE_MS,
  NO_DONT_KNOW_FIELDS,
  QUICK_START_HANDOFF_KEY,
  parseFormDraft,
  parseQuickStartHandoff,
  serializeFormDraft,
  serializeQuickStartHandoff,
} from "@/lib/form-draft";
import type { VisaProfile } from "@/lib/types";

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");
const base = {
  nationality: "Pakistan", targetRegion: "portugal", age: 31, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  ptSalaryEurMonthly: 2500, ptContractMonths: 12, ptTechVisaCertified: "yes",
  ptRemoteWork: "yes", ptRemoteIncomeEurMonthly: 4000, ptRemoteForeign: "yes",
  ptFamilyCount: 0, ptPortugueseLevel: "a2",
} as VisaProfile;

describe("Round4 Portugal 2027 amounts (official DR) + date gate", () => {
  it("2027: old 2026 amounts no longer pass, new amounts pass at edge", () => {
    const at = "2027-01-02";
    // D1 min wage 970 (DL 236-B/2026)
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 920 }, at).ptD1Ok).toBe(false);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 969 }, at).ptD1GapEur).toBe(1);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 970 }, at).ptD1Ok).toBe(true);
    // D3 amber 3x IAS 555.39 = 1666.17 (Portaria 620-E/2026/1)
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1611.39 }, at).ptD3Band).toBe("blocked");
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1666.16 }, at).ptD3Band).toBe("blocked");
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1666.17 }, at).ptD3Band).toBe("amber");
    // Tech 2.5x IAS = 1388.48
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1342.83 }, at).ptTechOk).toBe(false);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1388.47 }, at).ptTechOk).toBe(false);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1388.48 }, at).ptTechOk).toBe(true);
    // D8 4x970=3880, spouse +485, child +291
    expect(derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 3680 }, at).ptD8Ok).toBe(false);
    expect(derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 3879 }, at).ptD8GapEur).toBe(1);
    expect(derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 3880 }, at).ptD8Ok).toBe(true);
    const fam = derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 4655, ptFamilyCount: 2 }, at);
    expect(fam.ptD8ThresholdEur).toBe(3880 + 485 + 291);
    expect(fam.ptD8Ok).toBe(false);
    expect(derivePortugal(base, at).ptAmountsExpired).toBe(false);
    expect(derivePortugal(base, at).ptAmountsYear).toBe(2027);
    const w = derivePortugal(base, at).ptWording;
    for (const s of ["2027", "970", "1,666.17", "1,388.48", "3,880"]) expect(w).toContain(s);
  });
  it("2026 dates still use 2026 amounts (no retroactive change)", () => {
    const d = derivePortugal({ ...base, ptSalaryEurMonthly: 920, ptRemoteIncomeEurMonthly: 3680 }, "2026-12-31");
    expect(d.ptD1Ok).toBe(true); expect(d.ptD8Ok).toBe(true); expect(d.ptAmountsYear).toBe(2026);
  });
  it("after 31 Dec 2027 fails closed like KR: no salary route can pass", () => {
    const rich = { ...base, ptSalaryEurMonthly: 9000, ptRemoteIncomeEurMonthly: 9000 };
    const d = derivePortugal(rich, "2028-01-01");
    expect(d.ptAmountsExpired).toBe(true);
    expect(d.ptD1SalaryOk).toBe(false); expect(d.ptD1Ok).toBe(false);
    expect(d.ptD3Ok).toBe(false); expect(d.ptD3Band).not.toBe("clear");
    expect(d.ptTechSalaryOk).toBe(false); expect(d.ptTechOk).toBe(false);
    expect(d.ptD8IncomeOk).toBe(false); expect(d.ptD8Ok).toBe(false);
    expect(d.ptWording.toLowerCase()).toContain("expired");
    expect(d.ptWording.toLowerCase()).toContain("cannot pass");
  });
  it("no stale 2026 Portugal amounts in user/AI copy", () => {
    for (const f of ["lib/ai.ts", "lib/country-pages.ts", "lib/rag.ts", "lib/regions.ts", "lib/compare.ts", "app/form/page.tsx", "data/pathways.json"]) {
      const t = read(f);
      expect(t, f).not.toMatch(/€920|EUR 920|1,611\.39|1,342\.83|€3,680|EUR 3,680|3680 or more/);
      // 2027 amounts must never be labelled as 2026 amounts.
      expect(t, f).not.toMatch(/(?:€|EUR )(?:970|1,388\.48|1,666\.17|3,880)(?:\/month)? in 2026/);
      expect(t, f).toMatch(/970/);
    }
    const ev = read("lib/portugal-evidence-data.ts");
    expect(ev).toContain("236-B/2026"); expect(ev).toContain("620-E/2026");
    expect(ev).toContain("555.39"); expect(ev).toContain("diariodarepublica.pt");
  });
});

describe("Round4 privacy: draft expiry + QuickStart session handoff", () => {
  it("draft expires after 7 days; legacy draft with no date is dropped", () => {
    expect(FORM_DRAFT_MAX_AGE_MS).toBe(7 * 24 * 60 * 60 * 1000);
    const t0 = Date.parse("2027-01-02T00:00:00Z");
    const raw = serializeFormDraft({ values: { nationality: "Pakistan" }, step: 1, questionIdx: 0, guided: true }, t0);
    expect(parseFormDraft(raw, t0 + FORM_DRAFT_MAX_AGE_MS - 1)?.values.nationality).toBe("Pakistan");
    expect(parseFormDraft(raw, t0 + FORM_DRAFT_MAX_AGE_MS + 1)).toBeNull();
    const legacy = JSON.stringify({ values: { nationality: "Pakistan" }, step: 1, questionIdx: 0, guided: true });
    expect(parseFormDraft(legacy, t0)).toBeNull();
  });
  it("QuickStart handoff round-trips via storage value, junk rejected", () => {
    const raw = serializeQuickStartHandoff({ education: "master", years: 6, hasJobOffer: true });
    expect(parseQuickStartHandoff(raw)).toEqual({ education: "master", yearsExperience: "6", hasJobOffer: true });
    expect(parseQuickStartHandoff('{"education":"hacked","years":999,"hasJobOffer":"yes"}')).toEqual({});
    expect(parseQuickStartHandoff("not json")).toEqual({});
    expect(parseQuickStartHandoff(null)).toEqual({});
    expect(QUICK_START_HANDOFF_KEY).toContain("quick");
  });
  it("QuickStart puts no answers in URL; form reads session handoff, not URL answers", () => {
    const qs = read("components/QuickStart.tsx");
    expect(qs).not.toMatch(/education=\$\{|years=\$\{|offer=\$\{/);
    expect(qs).toContain("sessionStorage.setItem(QUICK_START_HANDOFF_KEY");
    expect(qs).toContain("/form?region=");
    const form = read("app/form/page.tsx");
    expect(form).not.toContain("parseQuickStartParams");
    expect(form).toContain("sessionStorage.getItem(QUICK_START_HANDOFF_KEY)");
    expect(form).toContain("sessionStorage.removeItem(QUICK_START_HANDOFF_KEY)");
    // expired/legacy draft is cleared from storage on restore
    expect(form).toMatch(/localStorage\.removeItem\(FORM_DRAFT_KEY\)/);
    // clear-draft note + button visible to user
    expect(form.toLowerCase()).toContain("7 days");
    expect(form).toContain("Clear draft");
  });
  it("privacy page tells the truth: draft, expiry, session handoff, date", () => {
    const p = read("app/privacy/page.tsx").toLowerCase();
    expect(p).toContain("draft");
    expect(p).toContain("7 days");
    expect(p).toContain("local storage");
    expect(p).toContain("session storage");
    expect(p).toMatch(/not (put|added)[^.]*page (address|url)|page address[^.]*never/);
    expect(p).toContain("last updated: 2 january 2027");
  });
});

describe("Round4 minor: required questions + error page honesty", () => {
  it("hides I don't know on required nationality/region/education/field/goal", () => {
    for (const f of ["nationality", "targetRegion", "education", "fieldOfWork", "goal", "goalGroup", "age", "savingsUsd", "yearsExperience"])
      expect(NO_DONT_KNOW_FIELDS as readonly string[]).toContain(f);
  });
  it("error page only claims saved answers when a draft exists", () => {
    const e = read("app/error.tsx");
    expect(e).toContain("FORM_DRAFT_KEY");
    expect(e).not.toContain("Your saved answers are still in your");
    expect(e.toLowerCase()).toContain("if you had started");
  });
});
