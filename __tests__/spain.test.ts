import { describe, expect, it } from "vitest";
import { deriveSpain } from "@/lib/spain";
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
  nationality: "Pakistan", targetRegion: "spain", age: 32, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  esSalaryEurYearly: 41356.36, esContractMonths: 12, esGraduationYear: 2018,
  esHardToFillListed: "no", esRemoteWork: "no", esRemoteIncomeEurMonthly: null,
  esRemoteMonths: null, esSpanishClientsShare: "none", esFamilyCount: 0,
} as VisaProfile;
describe("Spain fixed rules", () => {
  it("Blue Card exact 41356.36, contract 6+, degree/exp; gaps", () => {
    expect(deriveSpain(base).esBlueOk).toBe(true);
    const d = deriveSpain({ ...base, esSalaryEurYearly: 41356.35 });
    expect(d.esBlueOk).toBe(false); expect(d.esBlueGapEur).toBeCloseTo(0.01);
    expect(deriveSpain({ ...base, esContractMonths: 5 }).esBlueOk).toBe(false);
    expect(deriveSpain({ ...base, esContractMonths: 6 }).esBlueOk).toBe(true);
    expect(deriveSpain({ ...base, hasJobOffer: false, esSalaryEurYearly: 99999 }).esBlueOk).toBe(false);
    expect(deriveSpain({ ...base, education: "high_school", yearsExperience: 4, fieldOfWork: "Sales" }).esBlueOk).toBe(false);
    expect(deriveSpain({ ...base, education: "high_school", yearsExperience: 5, fieldOfWork: "Sales" }).esBlueOk).toBe(true);
  });
  it("reduced 33085.09 only recent grad <=3y or hard-to-fill yes; unknown never", () => {
    const low = { ...base, esSalaryEurYearly: 33085.09 };
    expect(deriveSpain(low).esBlueOk).toBe(false);
    expect(deriveSpain({ ...low, esGraduationYear: 2023 }).esBlueOk).toBe(true);
    expect(deriveSpain({ ...low, esGraduationYear: 2022 }).esBlueOk).toBe(false);
    expect(deriveSpain({ ...low, esHardToFillListed: "yes" }).esBlueOk).toBe(true);
    expect(deriveSpain({ ...low, esHardToFillListed: "unknown" }).esBlueOk).toBe(false);
    expect(deriveSpain({ ...low, esSalaryEurYearly: 33085.08, esGraduationYear: 2026 }).esBlueOk).toBe(false);
  });
  it("Teleworker exact 2442/mo, 3mo, degree or 3y, Spanish clients <=20%", () => {
    const tele = { ...base, hasJobOffer: false, esRemoteWork: "yes" as const, esRemoteIncomeEurMonthly: 2442, esRemoteMonths: 3 };
    expect(deriveSpain(tele).esTeleOk).toBe(true);
    expect(deriveSpain({ ...tele, esRemoteIncomeEurMonthly: 2441 }).esTeleOk).toBe(false);
    expect(deriveSpain({ ...tele, esRemoteMonths: 2 }).esTeleOk).toBe(false);
    expect(deriveSpain({ ...tele, esSpanishClientsShare: "over_20" }).esTeleOk).toBe(false);
    expect(deriveSpain({ ...tele, esSpanishClientsShare: "up_to_20" }).esTeleOk).toBe(true);
    expect(deriveSpain({ ...tele, education: "high_school", yearsExperience: 2 }).esTeleOk).toBe(false);
    expect(deriveSpain({ ...tele, education: "high_school", yearsExperience: 3 }).esTeleOk).toBe(true);
  });
  it("teleworker family adds 916 first, 305 each extra (2026)", () => {
    const tele = { ...base, hasJobOffer: false, esRemoteWork: "yes" as const, esRemoteMonths: 12 };
    expect(deriveSpain({ ...tele, esRemoteIncomeEurMonthly: 3358, esFamilyCount: 1 }).esTeleOk).toBe(true);
    expect(deriveSpain({ ...tele, esRemoteIncomeEurMonthly: 3357, esFamilyCount: 1 }).esTeleOk).toBe(false);
    expect(deriveSpain({ ...tele, esRemoteIncomeEurMonthly: 3663, esFamilyCount: 2 }).esTeleOk).toBe(true);
  });
  it("English/savings/age unscored in pathways", () => {
    for (const p of getPathwaysForRegion("spain")) expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings/i);
  });
});
describe("Spain wiring", () => {
  it("16 live, 7 coming, 23 regions, southern-europe split Portugal now live PR22", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(16);
    expect(REGIONS).toHaveLength(23);
    const live = REGIONS.filter(r => { const m = EXPLORE_TO_FORM_REGION_MAP[r.id]; return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion); });
    expect(live).toHaveLength(16); expect(REGIONS.length - live.length).toBe(7);
    expect(resolveRegionCountries("spain")).toEqual(["Spain"]);
    const se = REGIONS.find(r => r.id === "southern-europe");
    expect(se?.countries).not.toContain("Spain"); expect(se?.countries).not.toContain("Portugal");
  });
  it("pathways blue+teleworker only, PAC info-only not scored", () => {
    const ps = getPathwaysForRegion("spain");
    expect(ps.map(p => p.id)).toEqual(["es-eu-blue-card", "es-teleworker"]);
    const r = evaluateDomainRequirements(ps[0], normalizeProfile(base), []);
    expect(r.blockingRequirements).toHaveLength(0); expect(r.deterministicScore).toBe(100);
  });
  it("country page honesty", () => {
    const p = COUNTRY_PAGES.find(x => x.slug === "spain-work-visa-eligibility-checker");
    expect(p?.regionParam).toBe("spain"); expect(p?.faqs).toHaveLength(5); expect(COUNTRY_PAGES).toHaveLength(16);
    const t = JSON.stringify(p).toLowerCase();
    for (const s of ["41,356.36", "33,085.09", "2,442", "5 years", "10 years", "pac", "info-only", "spanish a2"]) expect(t).toContain(s);
  });
  it("compare unknown needs offer/remote, 12 cards; from Spain uses answers", () => {
    const cards = compareCountries({ ...base, targetRegion: "canada" });
    expect(cards).toHaveLength(16);
    const es = cards.find(c => c.country === "Spain");
    expect(es?.basicFit).toBeNull(); expect(es?.needsInfo).toMatch(/spain/i);
    const cur = compareCountries(base).find(c => c.country === "Spain");
    expect(cur?.isCurrent).toBe(true); expect(cur?.needsInfo).toBeUndefined();
  });
  it("registry Spain official rows", () => {
    const es = getSeedableCountry("spain");
    expect(es?.reviewedBy).toBe("Ghulam Mustafa"); expect(es?.evidence.length).toBeGreaterThanOrEqual(6);
    const urls = es!.evidence.map(r => r.source_url).join(" ");
    expect(urls).toContain("inclusion.gob.es"); expect(urls).toContain("boe.es");
    expect(new Set(es!.evidence.map(r => r.source_id)).size).toBe(es!.evidence.length);
    expect(JSON.stringify(es!.evidence)).not.toContain("73.26");
  });
});
import { findMatchingDomainPathway } from "@/lib/evaluator";
import { isEligibleAuthority } from "@/lib/evidence";
describe("Spain live regression 21 Dec: Blue Card missing", () => {
  it("evidence pathway names match Spain routes, not Germany", () => {
    const ps = getPathwaysForRegion("spain");
    for (const n of ["EU Blue Card", "EU Blue Card / Teleworker", "Spain EU Blue Card", "Highly qualified professionals (EU Blue Card)"])
      expect(findMatchingDomainPathway(n, "Spain", ps)?.id, n).toBe("es-eu-blue-card");
    for (const n of ["International Teleworker", "Spain International Teleworker"])
      expect(findMatchingDomainPathway(n, "Spain", ps)?.id, n).toBe("es-teleworker");
  });
  it("all Spain seed domains pass authority gate", () => {
    for (const r of getSeedableCountry("spain")!.evidence)
      expect(isEligibleAuthority(r as never), r.source_url).toBe(true);
  });
  it("48k permanent local offer, remote no: Blue 100, Teleworker blocked", () => {
    const p = { ...base, age: 30, esSalaryEurYearly: 48000, esContractMonths: 24, esRemoteWork: "no" as const };
    const ps = getPathwaysForRegion("spain");
    expect(evaluateDomainRequirements(ps[0], normalizeProfile(p), []).deterministicScore).toBe(100);
    expect(evaluateDomainRequirements(ps[1], normalizeProfile(p), []).blockingRequirements.length).toBeGreaterThan(0);
  });
});
