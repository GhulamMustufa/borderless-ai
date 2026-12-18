import { describe, expect, it } from "vitest";
import { deriveUae } from "@/lib/uae";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import { CERTIFIED_TARGET_REGIONS, EXPLORE_TO_FORM_REGION_MAP, REGIONS } from "@/lib/regions";
import { resolveRegionCountries } from "@/lib/countries";
import { getSeedableCountry } from "@/lib/evidence-seed-registry";
import { COUNTRY_PAGES } from "@/lib/country-pages";
import type { VisaProfile } from "@/lib/types";

const base: VisaProfile = {
  nationality: "Pakistan", targetRegion: "uae", age: 32, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  aeSalaryAedMonthly: 15000, aeMohreLevel: "2", aeAlreadyInUae: "no",
};
describe("UAE fixed rules", () => {
  it("no offer blocks all; standard needs only offer+age18, no salary invented", () => {
    expect(deriveUae({ ...base, hasJobOffer: false, aeSalaryAedMonthly: 90000 }).aeStandardOk).toBe(false);
    expect(deriveUae({ ...base, aeSalaryAedMonthly: 1000, education: "high_school" }).aeStandardOk).toBe(true);
  });
  it("Green exact 15000, level1-3, bachelor+; gaps/unknown honest", () => {
    expect(deriveUae(base).aeGreenOk).toBe(true);
    const d = deriveUae({ ...base, aeSalaryAedMonthly: 14999 });
    expect(d.aeGreenOk).toBe(false); expect(d.aeGreenGapAed).toBe(1);
    expect(deriveUae({ ...base, aeMohreLevel: "3" }).aeGreenOk).toBe(true);
    for (const l of ["4_5", "unknown"] as const) expect(deriveUae({ ...base, aeMohreLevel: l }).aeGreenOk).toBe(false);
    expect(deriveUae({ ...base, education: "high_school" }).aeGreenOk).toBe(false);
    expect(deriveUae({ ...base, aeSalaryAedMonthly: null }).aeGreenOk).toBe(false);
  });
  it("Golden exact 30000 level1-2 only", () => {
    expect(deriveUae({ ...base, aeSalaryAedMonthly: 30000 }).aeGoldenOk).toBe(true);
    const d = deriveUae({ ...base, aeSalaryAedMonthly: 29999 });
    expect(d.aeGoldenOk).toBe(false); expect(d.aeGoldenGapAed).toBe(1);
    expect(deriveUae({ ...base, aeSalaryAedMonthly: 30000, aeMohreLevel: "3" }).aeGoldenOk).toBe(false);
  });
  it("family salary 4000 flag; PR goal weak fit; English/savings unscored", () => {
    expect(deriveUae({ ...base, aeSalaryAedMonthly: 3999 }).aeFamilySalaryOk).toBe(false);
    expect(deriveUae({ ...base, aeSalaryAedMonthly: 4000 }).aeFamilySalaryOk).toBe(true);
    expect(deriveUae({ ...base, goal: "pr" }).aePrGoalWeakFit).toBe(true);
    expect(deriveUae({ ...base, age: 60 }).aeGreenOk).toBe(true);
    for (const p of getPathwaysForRegion("uae")) expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings/i);
  });
});
describe("UAE wiring", () => {
  it("11 live, 9 coming, 20 regions, middle-east split", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(11);
    expect(REGIONS).toHaveLength(20);
    const live = REGIONS.filter(r => { const m = EXPLORE_TO_FORM_REGION_MAP[r.id]; return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion); });
    expect(live).toHaveLength(11); expect(REGIONS.length - live.length).toBe(9);
    expect(resolveRegionCountries("uae")).toEqual(["United Arab Emirates"]);
    const me = REGIONS.find(r => r.id === "middle-east");
    expect(me?.countries).not.toContain("UAE");
  });
  it("pathways standard/green/golden score 100 green at base", () => {
    const ps = getPathwaysForRegion("uae");
    expect(ps.map(p => p.id)).toEqual(["ae-standard-employment", "ae-green-skilled", "ae-golden-skilled"]);
    const r = evaluateDomainRequirements(ps[1], normalizeProfile(base), []);
    expect(r.blockingRequirements).toHaveLength(0); expect(r.deterministicScore).toBe(100);
    expect(JSON.stringify(ps).toLowerCase()).toContain("no pr");
  });
  it("country page FAQs no-PR plain", () => {
    const p = COUNTRY_PAGES.find(x => x.slug === "uae-work-visa-eligibility-checker");
    expect(p?.regionParam).toBe("uae"); expect(p?.faqs).toHaveLength(5); expect(COUNTRY_PAGES).toHaveLength(11);
    const t = JSON.stringify(p).toLowerCase();
    for (const s of ["15,000", "30,000", "4,000", "no pr", "employer applies", "check your emirate"]) expect(t).toContain(s);
  });
  it("compare unknown needs offer+salary, 11 cards; from UAE uses answers", () => {
    const cards = compareCountries({ ...base, targetRegion: "canada" });
    expect(cards).toHaveLength(11);
    const ae = cards.find(c => c.country === "UAE" || c.country === "United Arab Emirates");
    expect(ae?.basicFit).toBeNull(); expect(ae?.needsInfo).toMatch(/needs your job offer \+ salary|needs a UAE job offer and salary/i);
    const cur = compareCountries(base).find(c => c.country === "UAE" || c.country === "United Arab Emirates");
    expect(cur?.isCurrent).toBe(true); expect(cur?.needsInfo).toBeUndefined();
  });
  it("registry UAE official rows incl MOFA/ADDED for Golden", () => {
    const ae = getSeedableCountry("uae");
    expect(ae?.reviewedBy).toBe("Ghulam Mustafa"); expect(ae?.evidence.length).toBeGreaterThanOrEqual(7);
    const urls = ae!.evidence.map(r => r.source_url).join(" ");
    expect(urls).toContain("mofa.gov.ae"); expect(urls).toContain("added.gov.ae"); expect(urls).toContain("icp.gov.ae");
    expect(new Set(ae!.evidence.map(r => r.source_id)).size).toBe(ae!.evidence.length);
  });
});
