import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { betterCountries, plainVerdict } from "@/lib/better-countries";
import type { VisaProfile } from "@/lib/types";

const weakCanada: VisaProfile = { nationality:"Pakistan", targetRegion:"canada", age:40, education:"high_school", yearsExperience:0, fieldOfWork:"Retail", englishTest:"none", testScore:null, savingsUsd:1000, goal:"work" };
const strongCanada: VisaProfile = { nationality:"India", targetRegion:"canada", age:29, education:"master", yearsExperience:6, fieldOfWork:"Software & IT", englishTest:"ielts", testScore:8, savingsUsd:25000, goal:"pr" };
const page = readFileSync("app/results/page.tsx","utf8");
const form = readFileSync("app/form/page.tsx","utf8");

describe("PR36 better countries + simple result", () => {
  it("weak profile with no unblocked better country: honest none, never a blocked suggestion", () => {
    // P1 trust fix: blocked countries are never suggested as better.
    // This weak profile is blocked everywhere we can judge, so no suggestion.
    const r = betterCountries(weakCanada, 35, "BLOCKED");
    expect(r.kind).toBe("none");
  });
  it("chosen country blocked but others fit: up to 2 better, never itself, never blocked, no needs-info fake scores", () => {
    const strongUkNoOffer: VisaProfile = { ...strongCanada, targetRegion: "uk", goal: "work", hasJobOffer: false };
    const r = betterCountries(strongUkNoOffer, 35, "BLOCKED");
    expect(r.kind).toBe("better");
    if (r.kind === "better") {
      expect(r.cards.length).toBeGreaterThan(0);
      expect(r.cards.length).toBeLessThanOrEqual(2);
      for (const c of r.cards) { expect(c.isCurrent).toBe(false); expect(c.basicFit).not.toBeNull(); expect(c.blockerCount).toBe(0); expect(c.whyBetter.length).toBeGreaterThan(0); }
    }
  });
  it("strong chosen country: no push", () => {
    expect(betterCountries(strongCanada, 88, "ELIGIBLE").kind).toBe("good");
  });
  it("blocked even with score 60+ still suggests", () => {
    expect(betterCountries(weakCanada, 65, "BLOCKED").kind).not.toBe("good");
  });
  it("plain verdict easy words", () => {
    expect(plainVerdict("Canada", 35, "English score")).toContain("Canada is hard for you today");
    expect(plainVerdict("Canada", 88)).toContain("good match");
    expect(plainVerdict("Canada", 55)).toContain("possible");
  });
  it("result: better visible, detail collapsed, hard words gone from top", () => {
    expect(page).toContain("Better for you");
    expect(page).toContain("See detail");
    const top = page.slice(page.indexOf("Better for you") - 2000, page.indexOf("Better for you"));
    expect(top).not.toContain("Blocker:");
    expect(page).toContain("Main problem");
    expect(page).toContain("papers you need");
    expect(page).toContain("Help only, not legal advice");
  });
  it("answers kept on check tap", () => {
    expect(page).toContain("PREFILL_PROFILE_KEY");
    expect(form).toContain("PREFILL_PROFILE_KEY");
  });
});
