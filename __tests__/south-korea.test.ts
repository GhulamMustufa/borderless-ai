import { describe, expect, it } from "vitest";
import { deriveSouthKorea } from "@/lib/south-korea";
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
  nationality: "Pakistan", targetRegion: "south-korea", age: 31, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  krSalaryKrwYearly: 35000000, krE7Type: "e7_1", krJobListed: "yes",
  krDegreeRelated: "yes", krDegreeStem: "yes", krRelatedExpYears: 5,
  krTopik: "3", krInKorea: "yes", krYearsInKorea: 3, krLastYearIncomeKrw: 45000000,
} as VisaProfile;
const D = "2026-12-19";
describe("South Korea E-7 wage floors 2026 exact", () => {
  it("E-7-1 edges 31119999/31120000, E-7-2/3 edges 25889999/25890000", () => {
    const f = (s: number, t: string) => deriveSouthKorea({ ...base, krSalaryKrwYearly: s, krE7Type: t as never }, D);
    expect(f(31119999, "e7_1").krSalaryOk).toBe(false); expect(f(31119999, "e7_1").krSalaryGapKrw).toBe(1);
    expect(f(31120000, "e7_1").krSalaryOk).toBe(true); expect(f(31120000, "e7_1").krFloorKrw).toBe(31120000);
    expect(f(25889999, "e7_2").krSalaryOk).toBe(false); expect(f(25889999, "e7_2").krSalaryGapKrw).toBe(1);
    expect(f(25890000, "e7_2").krSalaryOk).toBe(true);
    expect(f(25889999, "e7_3").krSalaryOk).toBe(false); expect(f(25890000, "e7_3").krSalaryOk).toBe(true);
    expect(f(25890000, "e7_3").krFloorKrw).toBe(25890000);
  });
  it("type unknown never guessed: 25.89-31.12M needs type check, 31.12M+ passes all, below 25.89M fails", () => {
    const u = deriveSouthKorea({ ...base, krSalaryKrwYearly: 28000000, krE7Type: "unknown" }, D);
    expect(u.krNeedsTypeCheck).toBe(true); expect(u.krSalaryOk).toBe(false); expect(u.krE7Ok).toBe(false);
    expect(deriveSouthKorea({ ...base, krSalaryKrwYearly: 31120000, krE7Type: "unknown" }, D).krSalaryOk).toBe(true);
    expect(deriveSouthKorea({ ...base, krSalaryKrwYearly: 25889999, krE7Type: "unknown" }, D).krSalaryOk).toBe(false);
  });
  it("offer + listed job required; listed unknown/no never passes", () => {
    expect(deriveSouthKorea({ ...base, hasJobOffer: false }, D).krE7Ok).toBe(false);
    expect(deriveSouthKorea({ ...base, krJobListed: "unknown" }, D).krE7Ok).toBe(false);
    expect(deriveSouthKorea({ ...base, krJobListed: "unknown" }, D).krJobListedOk).toBe(false);
    expect(deriveSouthKorea({ ...base, krJobListed: "no" }, D).krE7Ok).toBe(false);
    expect(deriveSouthKorea(base, D).krE7Ok).toBe(true);
    expect(deriveSouthKorea({ ...base, krSalaryKrwYearly: null }, D).krSalaryKnown).toBe(false);
  });
  it("degree/experience rule: master related, bachelor related+1y, or 5y related", () => {
    const f = (p: Partial<VisaProfile>) => deriveSouthKorea({ ...base, ...p }, D);
    expect(f({ education: "master", krDegreeRelated: "yes", krRelatedExpYears: 0 }).krQualExpOk).toBe(true);
    expect(f({ education: "bachelor", krDegreeRelated: "yes", krRelatedExpYears: 0 }).krQualExpOk).toBe(false);
    expect(f({ education: "bachelor", krDegreeRelated: "yes", krRelatedExpYears: 0 }).krQualExpGapYears).toBe(1);
    expect(f({ education: "bachelor", krDegreeRelated: "yes", krRelatedExpYears: 1 }).krQualExpOk).toBe(true);
    expect(f({ education: "high_school", krDegreeRelated: "no", krRelatedExpYears: 4 }).krQualExpOk).toBe(false);
    expect(f({ education: "high_school", krDegreeRelated: "no", krRelatedExpYears: 5 }).krQualExpOk).toBe(true);
    expect(f({ education: "master", krDegreeRelated: "unknown", krRelatedExpYears: 2 }).krQualExpOk).toBe(false);
  });
  it("floors expire 31 Dec 2026: fail closed from 1 Jan 2027, wording says review Jan 2027 + own pay rule", () => {
    expect(deriveSouthKorea(base, "2026-12-31").krSalaryOk).toBe(true);
    const expired = deriveSouthKorea(base, "2027-01-01");
    expect(expired.krFloorExpired).toBe(true); expect(expired.krSalaryOk).toBe(false); expect(expired.krE7Ok).toBe(false);
    const w = deriveSouthKorea(base, D).krWording.toLowerCase();
    for (const s of ["31 december 2026", "january 2027", "own pay rule", "spouse cannot work", "f-3", "105", "no promise", "before bonus", "+40"]) expect(w).toContain(s);
  });
});
describe("South Korea F-2-7 common points exact, in Korea only", () => {
  it("worked example 23+17+10+40=90 passes; no Korean + 30-40M = 70 fails", () => {
    const ok = deriveSouthKorea({ ...base, age: 32, education: "bachelor", krDegreeStem: "yes", krTopik: "3", krLastYearIncomeKrw: 45000000 }, D);
    expect(ok.krF27AgePoints).toBe(23); expect(ok.krF27EducationPoints).toBe(17);
    expect(ok.krF27TopikPoints).toBe(10); expect(ok.krF27IncomePoints).toBe(40);
    expect(ok.krF27Points).toBe(90); expect(ok.krF27PointsOk).toBe(true); expect(ok.krF27Gap80).toBe(0);
    const no = deriveSouthKorea({ ...base, age: 32, education: "bachelor", krDegreeStem: "yes", krTopik: "none", krLastYearIncomeKrw: 35000000 }, D);
    expect(no.krF27Points).toBe(70); expect(no.krF27PointsOk).toBe(false); expect(no.krF27Gap80).toBe(10);
  });
  it("age/education/TOPIK/income table edges", () => {
    const age = (a: number) => deriveSouthKorea({ ...base, age: a }, D).krF27AgePoints;
    expect([18, 24, 25, 29, 30, 34, 35, 39, 40, 44, 45, 50, 51].map(age)).toEqual([23, 23, 25, 25, 23, 23, 20, 20, 12, 12, 8, 8, 3]);
    const edu = (e: string, stem: string) => deriveSouthKorea({ ...base, education: e as never, krDegreeStem: stem as never }, D).krF27EducationPoints;
    expect(edu("phd", "yes")).toBe(25); expect(edu("phd", "no")).toBe(20);
    expect(edu("master", "yes")).toBe(20); expect(edu("master", "unknown")).toBe(17);
    expect(edu("bachelor", "yes")).toBe(17); expect(edu("bachelor", "no")).toBe(15);
    expect(edu("high_school", "yes")).toBe(0);
    const topik = (t: string) => deriveSouthKorea({ ...base, krTopik: t as never }, D).krF27TopikPoints;
    expect(["none", "1", "2", "3", "4", "5", "6"].map(topik)).toEqual([0, 3, 5, 10, 15, 20, 20]);
    const inc = (v: number | null) => deriveSouthKorea({ ...base, krLastYearIncomeKrw: v }, D).krF27IncomePoints;
    expect(inc(100000000)).toBe(60); expect(inc(99999999)).toBe(58); expect(inc(90000000)).toBe(58);
    expect(inc(80000000)).toBe(56); expect(inc(70000000)).toBe(53); expect(inc(60000000)).toBe(50);
    expect(inc(50000000)).toBe(45); expect(inc(40000000)).toBe(40); expect(inc(39999999)).toBe(30);
    expect(inc(30000000)).toBe(30); expect(inc(29999999)).toBe(10); expect(inc(null)).toBe(0);
  });
  it("outside Korea never passes F-2-7 step-up; category always conditional", () => {
    const out = deriveSouthKorea({ ...base, krInKorea: "no" }, D);
    expect(out.krF27PointsOk).toBe(false); expect(out.krInKoreaOk).toBe(false);
    expect(deriveSouthKorea(base, D).krF27CategoryChecked).toBe(false);
    expect(deriveSouthKorea(base, D).krEmployerChecked).toBe(false);
  });
  it("pathways E-7 + F-2-7 conditional, info-only routes not scored, no english/savings", () => {
    const ps = getPathwaysForRegion("south-korea");
    expect(ps.map((p) => p.id)).toEqual(["kr-e7", "kr-f2-7"]);
    for (const p of ps) {
      const r = evaluateDomainRequirements(p, normalizeProfile(base), []);
      expect(r.deterministicScore).toBeLessThan(100);
      expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings/i);
    }
    const t = JSON.stringify(ps).toLowerCase();
    for (const s of ["e-7-4", "f-2-r", "d-10", "e-9"]) expect(t).not.toContain(s);
  });
});
describe("South Korea wiring 15 live honest", () => {
  it("15 live, 7 coming, 22 regions, legacy jp-kr maps to South Korea, Japan stays live", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(15);
    expect(CERTIFIED_TARGET_REGIONS.has("south-korea" as never)).toBe(true);
    expect(CERTIFIED_TARGET_REGIONS.has("japan" as never)).toBe(true);
    expect(REGIONS).toHaveLength(22);
    const live = REGIONS.filter((r) => { const m = EXPLORE_TO_FORM_REGION_MAP[r.id]; return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion); });
    expect(live).toHaveLength(15); expect(REGIONS.length - live.length).toBe(7);
    expect(resolveRegionCountries("south-korea")).toEqual(["South Korea"]);
    expect(resolveRegionCountries("south korea")).toEqual(["South Korea"]);
    expect(EXPLORE_TO_FORM_REGION_MAP["jp-kr"].targetRegion).toBe("south-korea");
    expect(EXPLORE_TO_FORM_REGION_MAP["south-korea"].targetRegion).toBe("south-korea");
    expect(detectUnsupportedCountryFromQuery("What are visa requirements to work in South Korea?")).toEqual([]);
    expect(detectCountriesFromQuery("What are visa requirements to work in South Korea?")).toEqual(["South Korea"]);
    expect(detectCountriesFromQuery("I live in South Korea but want a work visa for Japan.")).toEqual(["Japan"]);
  });
  it("country page honesty FAQ5", () => {
    const p = COUNTRY_PAGES.find((x) => x.slug === "south-korea-work-visa-eligibility-checker");
    expect(p?.regionParam).toBe("south-korea"); expect(p?.faqs).toHaveLength(5); expect(COUNTRY_PAGES).toHaveLength(15);
    const t = JSON.stringify(p).toLowerCase();
    for (const s of ["31,120,000", "25,890,000", "31 december 2026", "january 2027", "own pay rule", "e-7-1", "e-7-2", "e-7-3", "f-2-7", "80 points", "before bonus", "+40", "e-7-4", "f-2-r", "d-10", "e-9", "info-only", "spouse cannot work", "f-3", "105", "korean test", "no promise", "usd 60", "100,000", "scam", "india", "pakistan", "eps"]) expect(t).toContain(s);
    expect(t).not.toContain("citizenship after");
  });
  it("compare unknown null needs Korea offer+salary, current scored, 15 cards", () => {
    const cards = compareCountries({ ...base, targetRegion: "canada" });
    expect(cards).toHaveLength(15);
    const kr = cards.find((c) => c.country === "South Korea")!;
    expect(kr.basicFit).toBeNull(); expect(kr.needsInfo).toMatch(/South Korea.*needs|needs.*South Korea/i);
    expect(kr.needsInfo).toMatch(/31,120,000/);
    const scored = cards.filter((c) => c.basicFit != null);
    expect(kr.rank).toBeGreaterThan(Math.max(...scored.map((c) => c.rank)));
    const cur = compareCountries(base).find((c) => c.country === "South Korea");
    expect(cur?.isCurrent).toBe(true); expect(cur?.needsInfo).toBeUndefined(); expect(cur?.basicFit).not.toBeNull();
    const blank = compareCountries({ ...base, hasJobOffer: false, krSalaryKrwYearly: null }).find((c) => c.country === "South Korea");
    expect(blank?.basicFit).toBeNull();
  });
  it("registry 7 official rows fails closed until seeded", () => {
    const kr = getSeedableCountry("south-korea");
    expect(kr?.reviewedBy).toBe("Ghulam Mustafa"); expect(kr!.evidence).toHaveLength(7);
    for (const row of kr!.evidence) expect(row.source_url).toMatch(/immigration\.go\.kr|hikorea\.go\.kr|law\.go\.kr|visa\.go\.kr|work24\.go\.kr/);
    expect(new Set(kr!.evidence.map((r) => r.source_id)).size).toBe(7);
    const all = kr!.evidence.map((r) => r.content).join(" ").toLowerCase();
    for (const s of ["31,120,000", "31 december 2026", "january 2027", "own pay rule"]) expect(all).toContain(s);
  });
});
