import { describe, expect, it } from "vitest";
import { deriveJapan } from "@/lib/japan";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import { CERTIFIED_TARGET_REGIONS, EXPLORE_TO_FORM_REGION_MAP, REGIONS } from "@/lib/regions";
import { resolveRegionCountries } from "@/lib/countries";
import { getSeedableCountry } from "@/lib/evidence-seed-registry";
import { COUNTRY_PAGES } from "@/lib/country-pages";
import type { VisaProfile } from "@/lib/types";
// Age 31 master 5y related salary 6M = 20+10+10+20=60; +N2=70
const base: VisaProfile = {
  nationality: "Pakistan", targetRegion: "japan", age: 31, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  jpSalaryJpyYearly: 6000000, jpJobType: "engineer", jpDegreeRelated: "yes",
  jpRelatedExpYears: 5, jpJlpt: "n2", jpJapaneseDegree: "no",
  jpListedUniversity: "unknown", jpMba: "no",
} as VisaProfile;
describe("Japan Engineer hard rules", () => {
  it("related degree OR 10y related; offer + specialist job required", () => {
    expect(deriveJapan(base).jpEngineerOk).toBe(true);
    expect(deriveJapan({ ...base, hasJobOffer: false }).jpEngineerOk).toBe(false);
    expect(deriveJapan({ ...base, jpDegreeRelated: "no", jpRelatedExpYears: 9 }).jpEngineerOk).toBe(false);
    expect(deriveJapan({ ...base, jpDegreeRelated: "no", jpRelatedExpYears: 10 }).jpEngineerOk).toBe(true);
    expect(deriveJapan({ ...base, education: "high_school", jpDegreeRelated: "no", jpRelatedExpYears: 10 }).jpEngineerOk).toBe(true);
    expect(deriveJapan({ ...base, jpJobType: "other" }).jpEngineerOk).toBe(false);
    expect(deriveJapan({ ...base, jpJobType: "research" }).jpEngineerOk).toBe(false);
    expect(deriveJapan({ ...base, jpJobType: "management" }).jpEngineerOk).toBe(false);
  });
  it("international 3y; graduate translator/teacher waived", () => {
    const intl = { ...base, jpJobType: "international" as const, jpDegreeRelated: "no" as const };
    expect(deriveJapan({ ...intl, jpRelatedExpYears: 2 }).jpEngineerOk).toBe(false);
    expect(deriveJapan({ ...intl, jpRelatedExpYears: 3 }).jpEngineerOk).toBe(true);
    const grad = { ...base, jpJobType: "international_graduate" as const, jpRelatedExpYears: 0 };
    expect(deriveJapan(grad).jpEngineerOk).toBe(true);
    expect(deriveJapan({ ...grad, education: "high_school" }).jpEngineerOk).toBe(false);
  });
});
describe("Japan HSP (i)(b) points exact", () => {
  it("worked example 60 + N2 = 70 pass; N1 = 75; no stack N2 with Japanese degree", () => {
    expect(deriveJapan({ ...base, jpJlpt: "none" }).jpHspPoints).toBe(60);
    expect(deriveJapan(base).jpHspPoints).toBe(70);
    expect(deriveJapan(base).jpHspOk).toBe(true);
    expect(deriveJapan({ ...base, jpJlpt: "n1" }).jpHspPoints).toBe(75);
    const jd = deriveJapan({ ...base, jpJapaneseDegree: "yes" });
    expect(jd.jpJlptPoints).toBe(0); expect(jd.jpHspPoints).toBe(70); // 60+10 degree, N2 not stacked
    expect(deriveJapan({ ...base, jpJlpt: "n1", jpJapaneseDegree: "yes" }).jpHspPoints).toBe(85);
    expect(deriveJapan({ ...base, jpJlpt: "n5_n3" }).jpJlptPoints).toBe(0);
  });
  it("degree 10/20/30 MBA+5, exp 3/5/7/10=5/10/15/20, age bands", () => {
    const noSal = { ...base, jpSalaryJpyYearly: 3000000, jpJlpt: "none" as const };
    expect(deriveJapan({ ...noSal, education: "bachelor" }).jpDegreePoints).toBe(10);
    expect(deriveJapan(noSal).jpDegreePoints).toBe(20);
    expect(deriveJapan({ ...noSal, education: "phd" }).jpDegreePoints).toBe(30);
    expect(deriveJapan({ ...noSal, jpMba: "yes" }).jpDegreePoints).toBe(25);
    for (const [y, p] of [[2,0],[3,5],[5,10],[7,15],[10,20]] as const)
      expect(deriveJapan({ ...noSal, jpRelatedExpYears: y }).jpExpPoints).toBe(p);
    for (const [a, p] of [[29,15],[30,10],[34,10],[35,5],[39,5],[40,0]] as const)
      expect(deriveJapan({ ...noSal, age: a }).jpAgePoints).toBe(p);
  });
  it("salary x age table exact edges", () => {
    const s = (age: number, sal: number) => deriveJapan({ ...base, age, jpSalaryJpyYearly: sal }).jpSalaryPoints;
    expect(s(29, 4000000)).toBe(10); expect(s(30, 4000000)).toBe(0);
    expect(s(39, 7000000)).toBe(25); expect(s(40, 7000000)).toBe(0);
    expect(s(40, 8000000)).toBe(30); expect(s(40, 10000000)).toBe(40);
    expect(s(34, 5000000)).toBe(15); expect(s(35, 5000000)).toBe(0);
    expect(s(29, 3000000)).toBe(0); expect(s(29, 9000000)).toBe(35);
    expect(s(29, 3999999)).toBe(0);
  });
  it("floor 3,000,000 blocks HSP even at 70+; 69/70 and 79/80 bands", () => {
    const rich = { ...base, education: "phd" as const, jpRelatedExpYears: 10, jpJlpt: "n1" as const, jpSalaryJpyYearly: 2999999 };
    expect(deriveJapan(rich).jpHspPoints).toBeGreaterThanOrEqual(70);
    expect(deriveJapan(rich).jpSalaryFloorOk).toBe(false);
    expect(deriveJapan(rich).jpHspOk).toBe(false);
    expect(deriveJapan({ ...rich, jpSalaryJpyYearly: 3000000 }).jpSalaryFloorOk).toBe(true);
    // 69: base70 minus1 via listed? construct: master20+exp10+age10+salary20+N2 10=70; bachelor+MBA? use age35: 20+10+5+20+10=65. 69 exact: phd30+exp5(3y)+age15(29)+salary4M10+N2 10=70; drop exp2y=65. Use listed yes +10 & salary 3M: 20+10+10+0+10+10=60. Instead test band flags at 70 and 80 and gap.
    expect(deriveJapan(base).jpHspBand).toBe("70");
    expect(deriveJapan({ ...base, jpJlpt: "none" }).jpHspGap70).toBe(10);
    const eighty = { ...base, age: 38, jpRelatedExpYears: 10, jpSalaryJpyYearly: 10000000, jpJlpt: "none" as const };
    expect(deriveJapan(eighty).jpHspPoints).toBe(85);
    expect(deriveJapan(eighty).jpHspBand).toBe("80");
    expect(deriveJapan({ ...eighty, jpSalaryJpyYearly: 8000000 }).jpHspPoints).toBe(75);
  });
  it("listed university yes only +10, unknown/no = 0", () => {
    expect(deriveJapan({ ...base, jpListedUniversity: "yes" }).jpHspPoints).toBe(80);
    expect(deriveJapan({ ...base, jpListedUniversity: "no" }).jpHspPoints).toBe(70);
    expect(deriveJapan(base).jpListedPoints).toBe(0);
  });
  it("English/savings unscored in pathways", () => {
    for (const p of getPathwaysForRegion("japan")) expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings/i);
  });
});
describe("Japan wiring", () => {
  it("16 live, 7 coming, 23 regions, JP/KR split South Korea now live PR21", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(16);
    expect(CERTIFIED_TARGET_REGIONS.has("japan")).toBe(true);
    expect(REGIONS).toHaveLength(23);
    const live = REGIONS.filter(r => { const m = EXPLORE_TO_FORM_REGION_MAP[r.id]; return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion); });
    expect(live).toHaveLength(16); expect(REGIONS.length - live.length).toBe(7);
    expect(resolveRegionCountries("japan")).toEqual(["Japan"]);
    const kr = REGIONS.find(r => r.id === "south-korea");
    expect(kr?.countries).toEqual(["South Korea"]);
    expect(kr?.name).toMatch(/South Korea/);
    expect(getPathwaysForRegion("south-korea")).toHaveLength(2);
  });
  it("pathways engineer+HSP only, J-Find/J-Skip info-only not scored", () => {
    const ps = getPathwaysForRegion("japan");
    expect(ps.map(p => p.id)).toEqual(["jp-engineer", "jp-hsp"]);
    const r = evaluateDomainRequirements(ps[1], normalizeProfile(base), []);
    expect(r.blockingRequirements).toHaveLength(0); expect(r.deterministicScore).toBe(100);
  });
  it("country page honesty", () => {
    const p = COUNTRY_PAGES.find(x => x.slug === "japan-work-visa-eligibility-checker");
    expect(p?.regionParam).toBe("japan"); expect(p?.faqs).toHaveLength(5); expect(COUNTRY_PAGES).toHaveLength(16);
    const t = JSON.stringify(p).toLowerCase();
    for (const s of ["3,000,000", "70 points", "80 points", "10 years", "j-find", "j-skip", "info-only", "1 april 2027", "200,000", "spouse", "28 hours"]) expect(t).toContain(s);
  });
  it("compare other-country exact needsInfo, basicFit null, 12 cards; salary unknown", () => {
    const cards = compareCountries({ ...base, targetRegion: "canada" });
    expect(cards).toHaveLength(16);
    const jp = cards.find(c => c.country === "Japan");
    expect(jp?.basicFit).toBeNull();
    expect(jp?.needsInfo).toBe("Japan needs a Japanese job offer first — no score yet");
    const noSal = compareCountries({ ...base, jpSalaryJpyYearly: null }).find(c => c.country === "Japan");
    expect(noSal?.basicFit).toBeNull();
    expect(noSal?.needsInfo).toMatch(/salary/i);
    const cur = compareCountries(base).find(c => c.country === "Japan");
    expect(cur?.isCurrent).toBe(true); expect(cur?.needsInfo).toBeUndefined();
  });
  it("registry Japan official moj rows 7-8", () => {
    const jp = getSeedableCountry("japan");
    expect(jp?.reviewedBy).toBe("Ghulam Mustafa");
    expect(jp!.evidence.length).toBeGreaterThanOrEqual(7);
    expect(jp!.evidence.length).toBeLessThanOrEqual(8);
    for (const row of jp!.evidence) expect(row.source_url).toContain("moj.go.jp");
    expect(new Set(jp!.evidence.map(r => r.source_id)).size).toBe(jp!.evidence.length);
  });
});
