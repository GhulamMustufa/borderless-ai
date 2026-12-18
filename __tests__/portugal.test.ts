import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import { derivePortugal } from "@/lib/portugal";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import { CERTIFIED_TARGET_REGIONS, EXPLORE_TO_FORM_REGION_MAP, REGIONS } from "@/lib/regions";
import { resolveRegionCountries, detectUnsupportedCountryFromQuery, detectCountriesFromQuery } from "@/lib/countries";
import { getSeedableCountry } from "@/lib/evidence-seed-registry";
import { COUNTRY_PAGES } from "@/lib/country-pages";
import type { VisaProfile } from "@/lib/types";
const base: VisaProfile = {
  nationality: "Pakistan", targetRegion: "portugal", age: 31, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  ptSalaryEurMonthly: 2500, ptContractMonths: 12, ptTechVisaCertified: "yes",
  ptRemoteWork: "yes", ptRemoteIncomeEurMonthly: 4000, ptRemoteForeign: "yes",
  ptFamilyCount: 0, ptPortugueseLevel: "a2",
} as VisaProfile;
describe("Portugal 2026 gates exact", () => {
  it("D1 edges 919/920, offer required", () => {
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 919 }).ptD1SalaryOk).toBe(false);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 919 }).ptD1GapEur).toBe(1);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 920 }).ptD1Ok).toBe(true);
    expect(derivePortugal({ ...base, hasJobOffer: false }).ptD1Ok).toBe(false);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: null }).ptSalaryKnown).toBe(false);
  });
  it("D3 amber 1611.39 needs check, green 2157, below blocked; contract+qual", () => {
    const amber = derivePortugal({ ...base, ptSalaryEurMonthly: 1611.39 });
    expect(amber.ptD3Band).toBe("amber"); expect(amber.ptD3NeedsCheck).toBe(true); expect(amber.ptD3Ok).toBe(false);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 2156 }).ptD3Band).toBe("amber");
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 2157 }).ptD3Ok).toBe(true);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1611.38 }).ptD3Band).toBe("blocked");
    expect(derivePortugal({ ...base, ptContractMonths: 5 }).ptD3Ok).toBe(false);
    expect(derivePortugal({ ...base, education: "high_school", yearsExperience: 4 }).ptD3QualOk).toBe(false);
    expect(derivePortugal({ ...base, education: "high_school", yearsExperience: 5 }).ptD3QualOk).toBe(true);
  });
  it("Tech Visa only certified yes, 1342.83 + 12mo", () => {
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1342.83 }).ptTechOk).toBe(true);
    expect(derivePortugal({ ...base, ptSalaryEurMonthly: 1342.82 }).ptTechOk).toBe(false);
    expect(derivePortugal({ ...base, ptTechVisaCertified: "unknown" }).ptTechOk).toBe(false);
    expect(derivePortugal({ ...base, ptContractMonths: 11 }).ptTechOk).toBe(false);
  });
  it("D8 3680 edges, family add, foreign only", () => {
    expect(derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 3679 }).ptD8Ok).toBe(false);
    expect(derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 3679 }).ptD8GapEur).toBe(1);
    expect(derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 3680 }).ptD8Ok).toBe(true);
    const fam = derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 4139, ptFamilyCount: 1 });
    expect(fam.ptD8ThresholdEur).toBe(4140); expect(fam.ptD8Ok).toBe(false);
    expect(derivePortugal({ ...base, ptRemoteIncomeEurMonthly: 4140, ptFamilyCount: 1 }).ptD8Ok).toBe(true);
    expect(derivePortugal({ ...base, ptRemoteForeign: "no" }).ptD8Ok).toBe(false);
    expect(derivePortugal({ ...base, ptRemoteWork: "no" }).ptD8Ok).toBe(false);
  });
  it("wording suspended, spouse wait, PR A2, citizenship 10yr, stale AIMA", () => {
    const w = derivePortugal(base).ptWording.toLowerCase();
    for (const s of ["suspended", "cannot apply", "2 years", "d3", "no wait", "5 years", "a2", "10 years", "pakistan", "2023", "consulate check", "920", "1,611.39", "3,680"]) expect(w).toContain(s);
    expect(derivePortugal({ ...base, ptPortugueseLevel: "none" }).ptPrPortugueseOk).toBe(false);
    expect(derivePortugal(base).ptPrPortugueseOk).toBe(true);
  });
  it("pathways scored D1 D3 Tech D8, job-seeker/D2 not scored, no english/savings/age", () => {
    const ps = getPathwaysForRegion("portugal");
    expect(ps.map((p) => p.id)).toEqual(["pt-d1", "pt-d3", "pt-tech-visa", "pt-d8"]);
    for (const p of ps) {
      const r = evaluateDomainRequirements(p, normalizeProfile(base), []);
      expect(r.deterministicScore).toBeLessThan(100);
      expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings|\bage\b/i);
    }
  });
});
describe("Portugal wiring 16 live honest", () => {
  it("16 live, 7 coming, 23 regions, southern split Italy/Greece/Malta stay", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(16);
    expect(CERTIFIED_TARGET_REGIONS.has("portugal" as never)).toBe(true);
    expect(REGIONS).toHaveLength(23);
    const live = REGIONS.filter((r) => { const m = EXPLORE_TO_FORM_REGION_MAP[r.id]; return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion); });
    expect(live).toHaveLength(16); expect(REGIONS.length - live.length).toBe(7);
    const south = REGIONS.find((r) => r.id === "southern-europe");
    expect(south?.countries).toEqual(["Italy", "Greece", "Malta"]);
    expect(resolveRegionCountries("portugal")).toEqual(["Portugal"]);
    expect(EXPLORE_TO_FORM_REGION_MAP["portugal"].targetRegion).toBe("portugal");
    expect(detectUnsupportedCountryFromQuery("Work visa for Portugal?")).toEqual([]);
    expect(detectCountriesFromQuery("Work visa for Portugal?")).toEqual(["Portugal"]);
  });
  it("country page honesty FAQ5", () => {
    const p = COUNTRY_PAGES.find((x) => x.slug === "portugal-work-visa-eligibility-checker");
    expect(p?.regionParam).toBe("portugal"); expect(p?.faqs).toHaveLength(5); expect(COUNTRY_PAGES).toHaveLength(16);
    const t = JSON.stringify(p).toLowerCase();
    for (const s of ["920", "1,611.39", "2,157", "2023", "3,680", "1,342.83", "suspended", "2 years", "5 years", "a2", "10 years", "pakistan", "110", "scam", "d2", "info-only"]) expect(t).toContain(s);
  });
  it("compare unknown null needs offer/salary or remote, current scored, 16 cards", () => {
    const cards = compareCountries({ ...base, targetRegion: "canada", ptRemoteWork: "no", ptRemoteIncomeEurMonthly: null });
    expect(cards).toHaveLength(16);
    const pt = cards.find((c) => c.country === "Portugal")!;
    expect(pt.basicFit).toBeNull(); expect(pt.needsInfo).toMatch(/Portugal.*needs|needs.*Portugal/i);
    expect(pt.needsInfo).toMatch(/3,680/);
    const cur = compareCountries(base).find((c) => c.country === "Portugal");
    expect(cur?.isCurrent).toBe(true); expect(cur?.basicFit).not.toBeNull();
  });
  it("registry official rows fails closed", () => {
    const pt = getSeedableCountry("portugal");
    expect(pt?.reviewedBy).toBe("Ghulam Mustafa"); expect(pt!.evidence.length).toBeGreaterThanOrEqual(7);
    for (const row of pt!.evidence) expect(row.source_url).toMatch(/aima\.gov\.pt|mne\.gov\.pt|diariodarepublica\.pt|dgert\.gov\.pt/);
    expect(new Set(pt!.evidence.map((r) => r.source_id)).size).toBe(pt!.evidence.length);
  });
});
describe("Pro coming soon, no broken Stripe upgrade", () => {
  it("dashboard/home/terms honest free first, waitlist mailto, no checkout form", () => {
    const dash = readFileSync("app/dashboard/page.tsx", "utf8");
    const home = readFileSync("app/page.tsx", "utf8");
    const terms = readFileSync("app/terms/page.tsx", "utf8");
    const score = readFileSync("app/api/score/route.ts", "utf8");
    for (const t of [dash, home]) expect(t.toLowerCase()).toContain("pro coming soon");
    expect(dash).toContain("mailto:ghulammustafa.mf@gmail.com");
    expect(dash.toLowerCase()).toContain("waitlist");
    expect(dash).not.toContain("/api/create-checkout");
    expect(dash).not.toContain("Upgrade to Pro");
    expect(home).not.toContain("Pro $9/month");
    expect(terms.toLowerCase()).toContain("pro is coming soon");
    expect(terms).not.toContain("billed through Stripe");
    expect(score).not.toContain("Upgrade to Pro for unlimited");
    expect(score.toLowerCase()).toContain("pro is coming soon");
  });
});
