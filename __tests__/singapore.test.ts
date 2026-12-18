import { describe, expect, it } from "vitest";
import { deriveSingapore } from "@/lib/singapore";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import { CERTIFIED_TARGET_REGIONS, EXPLORE_TO_FORM_REGION_MAP, REGIONS } from "@/lib/regions";
import { resolveRegionCountries, detectUnsupportedCountryFromQuery } from "@/lib/countries";
import { getSeedableCountry } from "@/lib/evidence-seed-registry";
import { COUNTRY_PAGES } from "@/lib/country-pages";
import type { VisaProfile } from "@/lib/types";
// Age 31 general: EP floor 2026 S$7,455 / 2027 S$8,000; finance 8,236/8,818
const base: VisaProfile = {
  nationality: "Pakistan", targetRegion: "singapore", age: 31, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  sgSalarySgdMonthly: 8000, sgFinancialSector: "no",
  sgDegreeTier: "other_degree", sgShortageOccupation: "no",
} as VisaProfile;
const d2026 = "2026-12-31", d2027 = "2027-01-01";
describe("Singapore EP salary ladders date-switched exact", () => {
  it("general 23/31/45 both dates, finance 23/31/45 both dates", () => {
    const f = (age:number, fin:string, date:string) => deriveSingapore({...base, age, sgFinancialSector: fin as never}, date);
    expect(f(23,"no",d2026).sgEpFloorSgd).toBe(5600); expect(f(23,"no",d2027).sgEpFloorSgd).toBe(6000);
    expect(f(31,"no",d2026).sgEpFloorSgd).toBe(7455); expect(f(31,"no",d2027).sgEpFloorSgd).toBe(8000);
    expect(f(45,"no",d2026).sgEpFloorSgd).toBe(10700); expect(f(50,"no",d2027).sgEpFloorSgd).toBe(11500);
    expect(f(23,"yes",d2026).sgEpFloorSgd).toBe(6200); expect(f(23,"yes",d2027).sgEpFloorSgd).toBe(6600);
    expect(f(31,"yes",d2026).sgEpFloorSgd).toBe(8236); expect(f(31,"yes",d2027).sgEpFloorSgd).toBe(8818);
    expect(f(45,"yes",d2026).sgEpFloorSgd).toBe(11800); expect(f(45,"yes",d2027).sgEpFloorSgd).toBe(12700);
    // every age step 2027 general +250 from 6000 to 11500
    for (let a=23;a<=45;a++) expect(f(a,"no",d2027).sgEpFloorSgd).toBe(6000+(a-23)*250);
  });
  it("salary at floor passes Stage 1, 1 below fails, gap exact; offer required", () => {
    expect(deriveSingapore(base, d2027).sgEpSalaryOk).toBe(true);
    const below = deriveSingapore({...base, sgSalarySgdMonthly:7999}, d2027);
    expect(below.sgEpSalaryOk).toBe(false); expect(below.sgEpGapSgd).toBe(1);
    expect(deriveSingapore({...base, hasJobOffer:false}, d2027).sgEpOk).toBe(false);
    expect(deriveSingapore({...base, sgSalarySgdMonthly:null}, d2027).sgSalaryKnown).toBe(false);
  });
  it("sector unknown shows both floors, only passes at finance floor", () => {
    const u = deriveSingapore({...base, sgFinancialSector:"unknown", sgSalarySgdMonthly:8000}, d2027);
    expect(u.sgEpFloorGeneralSgd).toBe(8000); expect(u.sgEpFloorFinanceSgd).toBe(8818);
    expect(u.sgEpSalaryOk).toBe(false);
    expect(deriveSingapore({...base, sgFinancialSector:"unknown", sgSalarySgdMonthly:8818}, d2027).sgEpSalaryOk).toBe(true);
  });
});
describe("Singapore COMPASS known points only, never pass", () => {
  it("C2 top 20 other 10 none/unknown 0; C5 yes range +10..+20", () => {
    expect(deriveSingapore({...base, sgDegreeTier:"top_tier"}, d2027).sgC2Points).toBe(20);
    expect(deriveSingapore(base, d2027).sgC2Points).toBe(10);
    expect(deriveSingapore({...base, sgDegreeTier:"none"}, d2027).sgC2Points).toBe(0);
    expect(deriveSingapore({...base, sgDegreeTier:"unknown"}, d2027).sgC2Points).toBe(0);
    const sol = deriveSingapore({...base, sgShortageOccupation:"yes"}, d2027);
    expect(sol.sgKnownPointsMin).toBe(20); expect(sol.sgKnownPointsMax).toBe(30);
    expect(sol.sgStillNeededMin).toBe(10); expect(sol.sgStillNeededMax).toBe(20);
    expect(deriveSingapore({...base, sgShortageOccupation:"unknown"}, d2027).sgKnownPointsMax).toBe(10);
  });
  it("wording known/still needed/SAT, no pass claim; exempt >=22500", () => {
    const w = deriveSingapore(base, d2027).sgCompassWording;
    expect(w).toMatch(/known/i); expect(w).toContain("10"); expect(w).toMatch(/still needed/i);
    expect(w).toMatch(/Self-Assessment Tool|SAT/); expect(w.toLowerCase()).not.toContain("pass compass");
    expect(w.toLowerCase()).not.toContain("you pass");
    const ex = deriveSingapore({...base, sgSalarySgdMonthly:22500}, d2027);
    expect(ex.sgCompassExempt).toBe(true); expect(ex.sgStillNeededMax).toBe(0);
    expect(deriveSingapore({...base, sgSalarySgdMonthly:22499}, d2027).sgCompassExempt).toBe(false);
  });
  it("EP pathway conditional COMPASS, not 100 unless exempt", () => {
    const ps = getPathwaysForRegion("singapore");
    expect(ps.map(p=>p.id)).toEqual(["sg-employment-pass","sg-s-pass"]);
    const r = evaluateDomainRequirements(ps[0], normalizeProfile(base), []);
    expect(r.deterministicScore).toBeLessThan(100);
    expect(r.deterministicStatus).toBe("CONDITIONALLY_ELIGIBLE");
    expect(JSON.stringify(ps).toLowerCase()).not.toContain("pass compass");
    for (const p of ps) expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings/i);
  });
});
describe("Singapore S Pass ladders + family gate", () => {
  it("general/finance 23/31/45 both dates exact", () => {
    const f=(age:number,fin:string,date:string)=>deriveSingapore({...base,age,sgFinancialSector:fin as never},date).sgSPassFloorSgd;
    expect(f(23,"no",d2026)).toBe(3300); expect(f(23,"no",d2027)).toBe(3600);
    expect(f(31,"no",d2026)).toBe(3845); expect(f(31,"no",d2027)).toBe(4145);
    expect(f(45,"no",d2026)).toBe(4800); expect(f(45,"no",d2027)).toBe(5100);
    expect(f(23,"yes",d2026)).toBe(3800); expect(f(23,"yes",d2027)).toBe(4000);
    expect(f(31,"yes",d2026)).toBe(4473); expect(f(31,"yes",d2027)).toBe(4600);
    expect(f(45,"yes",d2026)).toBe(5650); expect(f(45,"yes",d2027)).toBe(5650);
  });
  it("family S$6,000 gate", () => {
    expect(deriveSingapore({...base, sgSalarySgdMonthly:5999},d2027).sgFamilySalaryOk).toBe(false);
    expect(deriveSingapore({...base, sgSalarySgdMonthly:6000},d2027).sgFamilySalaryOk).toBe(true);
  });
});
describe("Singapore wiring", () => {
  it("15 live, 7 coming, 22 regions, South Korea now live PR21", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(15);
    expect(CERTIFIED_TARGET_REGIONS.has("singapore")).toBe(true);
    expect(REGIONS).toHaveLength(22);
    const live = REGIONS.filter(r=>{const m=EXPLORE_TO_FORM_REGION_MAP[r.id];return m&&CERTIFIED_TARGET_REGIONS.has(m.targetRegion);});
    expect(live).toHaveLength(15); expect(REGIONS.length-live.length).toBe(7);
    expect(resolveRegionCountries("singapore")).toEqual(["Singapore"]);
    const my = REGIONS.find(r=>r.id==="malaysia");
    expect(my?.countries).toEqual(["Malaysia"]); expect(my?.name).toMatch(/Malaysia/);
    expect(getPathwaysForRegion("malaysia").every(p=>p.country==="Malaysia")).toBe(true);
    expect(detectUnsupportedCountryFromQuery("What are visa requirements to work in Singapore?")).toEqual([]);
    expect(detectUnsupportedCountryFromQuery("I live in Malaysia but want a work visa for Singapore.")).toEqual([]);
  });
  it("country page honesty", () => {
    const p = COUNTRY_PAGES.find(x=>x.slug==="singapore-work-visa-eligibility-checker");
    expect(p?.regionParam).toBe("singapore"); expect(p?.faqs).toHaveLength(5); expect(COUNTRY_PAGES).toHaveLength(15);
    const t = JSON.stringify(p).toLowerCase();
    for (const s of ["s$6,000","s$11,500","s$6,600","s$12,700","40 points","self-assessment tool","s$22,500","s$105","s$225","14","no english test","discretionary","never promise","tech.pass","27 january 2027","one pass","s$650","scam"]) expect(t).toContain(s);
    expect(t).not.toContain("pass compass"); expect(t).not.toContain("you pass");
  });
  it("compare unknown needs SG offer+salary, null, not above scored; current scored", () => {
    const cards = compareCountries({...base, targetRegion:"canada"});
    expect(cards).toHaveLength(15);
    const sg = cards.find(c=>c.country==="Singapore")!;
    expect(sg.basicFit).toBeNull(); expect(sg.needsInfo).toMatch(/Singapore.*job offer.*salary|needs a Singapore job offer/i);
    const scored = cards.filter(c=>c.basicFit!=null);
    expect(sg.rank).toBeGreaterThan(Math.max(...scored.map(c=>c.rank)));
    const noSal = compareCountries({...base, sgSalarySgdMonthly:null}).find(c=>c.country==="Singapore");
    expect(noSal?.basicFit).toBeNull(); expect(noSal?.needsInfo).toMatch(/salary/i);
    const cur = compareCountries(base).find(c=>c.country==="Singapore");
    expect(cur?.isCurrent).toBe(true); expect(cur?.needsInfo).toBeUndefined(); expect(cur?.basicFit).not.toBeNull();
  });
  it("registry 7 official MOM/ICA rows", () => {
    const sg = getSeedableCountry("singapore");
    expect(sg?.reviewedBy).toBe("Ghulam Mustafa"); expect(sg!.evidence).toHaveLength(7);
    for (const row of sg!.evidence) expect(row.source_url).toMatch(/mom\.gov\.sg|ica\.gov\.sg/);
    expect(new Set(sg!.evidence.map(r=>r.source_id)).size).toBe(7);
  });
});
