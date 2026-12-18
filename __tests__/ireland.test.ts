import { describe, expect, it } from "vitest";
import { deriveIreland } from "@/lib/ireland";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import { CERTIFIED_TARGET_REGIONS, EXPLORE_TO_FORM_REGION_MAP, REGIONS } from "@/lib/regions";
import { resolveRegionCountries } from "@/lib/countries";
import { getSeedableCountry } from "@/lib/evidence-seed-registry";
import { COUNTRY_PAGES } from "@/lib/country-pages";
import type { VisaProfile } from "@/lib/types";

const YEAR = new Date().getFullYear();
const base: VisaProfile = {
  nationality: "Pakistan",
  targetRegion: "ireland",
  age: 32,
  education: "master",
  yearsExperience: 5,
  fieldOfWork: "Software & IT",
  englishTest: "none",
  testScore: null,
  savingsUsd: 0,
  goal: "pr",
  hasJobOffer: true,
  ieSalaryEurYearly: 40904,
  ieCriticalSkillsListed: "yes",
  ieDegreeRelated: "yes",
  ieGraduationYear: YEAR - 5,
  ieGraduationPlace: "other",
  ieContractLength: "2_plus",
  ieCareAgriRole: "unknown",
};

describe("Ireland fixed rules (2026, from 1 Mar 2026)", () => {
  it("no offer = both routes blocked", () => {
    const d = deriveIreland({ ...base, hasJobOffer: false });
    expect(d.ieOfferOk).toBe(false);
    expect(d.ieCsepOk).toBe(false);
    expect(d.ieGepOk).toBe(false);
  });
  it("CSEP pass at exactly 40904 listed + relevant degree + 2y contract", () => {
    expect(deriveIreland(base).ieCsepOk).toBe(true);
    expect(deriveIreland({ ...base, ieSalaryEurYearly: 40903 }).ieCsepOk).toBe(false);
    expect(deriveIreland({ ...base, ieSalaryEurYearly: 40903 }).ieCsepSalaryGap).toBe(1);
  });
  it("recent grad (<=12mo by year) CSEP band 36848; older grad does not get it", () => {
    expect(deriveIreland({ ...base, ieSalaryEurYearly: 36848, ieGraduationYear: YEAR }).ieCsepOk).toBe(true);
    expect(deriveIreland({ ...base, ieSalaryEurYearly: 36848, ieGraduationYear: YEAR - 3 }).ieCsepOk).toBe(false);
  });
  it("listed don't-know = needs list check, never pass (even high salary)", () => {
    const d = deriveIreland({ ...base, ieCriticalSkillsListed: "unknown", ieSalaryEurYearly: 90000 });
    expect(d.ieCsepNeedsListCheck).toBe(true);
    expect(d.ieCsepOk).toBe(false);
  });
  it("over 68911 no-degree route (not listed, experience); exactly 68911 is not over", () => {
    const p = { ...base, education: "high_school" as const, ieDegreeRelated: "no" as const, ieCriticalSkillsListed: "no" as const };
    expect(deriveIreland({ ...p, ieSalaryEurYearly: 68912 }).ieCsepOk).toBe(true);
    expect(deriveIreland({ ...p, ieSalaryEurYearly: 68911 }).ieCsepOk).toBe(false);
  });
  it("contract under 2y blocks CSEP, GEP can still pass", () => {
    const d = deriveIreland({ ...base, ieContractLength: "1_to_2" });
    expect(d.ieCsepOk).toBe(false);
    expect(d.ieGepOk).toBe(true);
    expect(deriveIreland({ ...base, ieContractLength: "unknown" }).ieCsepOk).toBe(false);
  });
  it("GEP pass at 36605; below shows exact gap and blocks both", () => {
    expect(deriveIreland({ ...base, ieCriticalSkillsListed: "no", ieSalaryEurYearly: 36605 }).ieGepOk).toBe(true);
    const d = deriveIreland({ ...base, ieSalaryEurYearly: 36000 });
    expect(d.ieGepOk).toBe(false);
    expect(d.ieGepSalaryGap).toBe(605);
    expect(d.ieCsepOk).toBe(false);
  });
  it("Irish recent grad GEP band 34009; other-country grad does not", () => {
    const p = { ...base, ieSalaryEurYearly: 34009, ieGraduationYear: YEAR };
    expect(deriveIreland({ ...p, ieGraduationPlace: "ireland" }).ieGepOk).toBe(true);
    expect(deriveIreland({ ...p, ieGraduationPlace: "other" }).ieGepOk).toBe(false);
  });
  it("care/agri 32691 only when role confirmed in that band", () => {
    const p = { ...base, ieSalaryEurYearly: 32691 };
    expect(deriveIreland({ ...p, ieCareAgriRole: "yes" }).ieGepOk).toBe(true);
    expect(deriveIreland({ ...p, ieCareAgriRole: "unknown" }).ieGepOk).toBe(false);
    expect(deriveIreland({ ...p, ieCareAgriRole: "no" }).ieGepOk).toBe(false);
  });
  it("salary don't-know = no pass either route", () => {
    const d = deriveIreland({ ...base, ieSalaryEurYearly: null });
    expect(d.ieSalaryKnown).toBe(false);
    expect(d.ieCsepOk).toBe(false);
    expect(d.ieGepOk).toBe(false);
  });
  it("English/age/savings never scored for Ireland", () => {
    const d = deriveIreland({ ...base, age: 60, englishTest: "none", savingsUsd: 0 });
    expect(d.ieCsepOk).toBe(true);
    for (const p of getPathwaysForRegion("ireland")) {
      expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings|age/i);
    }
  });
});

describe("Ireland wiring", () => {
  it("15 live, 7 coming soon, 22 regions", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(15);
    expect(CERTIFIED_TARGET_REGIONS.has("ireland")).toBe(true);
    expect(REGIONS).toHaveLength(22);
    const live = REGIONS.filter((r) => {
      const m = EXPLORE_TO_FORM_REGION_MAP[r.id];
      return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion);
    });
    expect(live).toHaveLength(15);
    expect(REGIONS.length - live.length).toBe(7);
    expect(EXPLORE_TO_FORM_REGION_MAP["ireland"].targetRegion).toBe("ireland");
    expect(resolveRegionCountries("ireland")).toEqual(["Ireland"]);
  });
  it("pathways: Critical Skills + General, base profile scores CSEP 100", () => {
    const pathways = getPathwaysForRegion("ireland");
    expect(pathways.map((p) => p.id)).toEqual(["ie-critical-skills", "ie-general"]);
    const r = evaluateDomainRequirements(pathways[0], normalizeProfile(base), []);
    expect(r.blockingRequirements).toHaveLength(0);
    expect(r.deterministicScore).toBe(100);
    const noOffer = evaluateDomainRequirements(pathways[1], normalizeProfile({ ...base, hasJobOffer: false }), []);
    expect(noOffer.blockingRequirements.length).toBeGreaterThan(0);
  });
  it("country page: 5 FAQs, 9 pages, 2026 bands + euro-5 note + not Schengen", () => {
    const ie = COUNTRY_PAGES.find((p) => p.slug === "ireland-work-visa-eligibility-checker");
    expect(ie).toBeTruthy();
    expect(ie?.regionParam).toBe("ireland");
    expect(ie?.faqs).toHaveLength(5);
    expect(ie?.updated).toBe("18 December 2026");
    expect(COUNTRY_PAGES).toHaveLength(15);
    const text = JSON.stringify(ie);
    for (const s of ["40,904", "36,848", "68,911", "36,605", "34,009", "32,691", "40,909", "Stamp 4", "21 months", "57 months", "Stamp 1G", "Schengen", "1,000"]) {
      expect(text).toContain(s);
    }
  });
  it("compare from another country: 12 cards, Ireland needs offer+salary, no fake number", () => {
    const cards = compareCountries({ ...base, targetRegion: "canada" });
    expect(cards).toHaveLength(15);
    const ie = cards.find((c) => c.country === "Ireland");
    expect(ie?.basicFit).toBeNull();
    expect(ie?.needsInfo).toMatch(/needs an Ireland job offer and salary/i);
  });
  it("compare from Ireland check uses Ireland answers", () => {
    const ie = compareCountries(base).find((c) => c.country === "Ireland");
    expect(ie?.isCurrent).toBe(true);
    expect(ie?.basicFit).toBe(100);
    expect(ie?.needsInfo).toBeUndefined();
  });
  it("registry: Ireland, 7 official rows, reviewed by Ghulam Mustafa", () => {
    const ie = getSeedableCountry("ireland");
    expect(ie).toBeTruthy();
    expect(ie?.reviewedBy).toBe("Ghulam Mustafa");
    expect(ie?.evidence).toHaveLength(7);
    for (const row of ie!.evidence) {
      expect(row.country).toBe("Ireland");
      expect(row.source_url).toMatch(/^https:\/\/(enterprise\.gov\.ie|www\.irishimmigration\.ie)\//);
      expect(row.content.length).toBeGreaterThan(40);
    }
    expect(new Set(ie!.evidence.map((r) => r.source_id)).size).toBe(7);
    expect(JSON.stringify(ie!.evidence)).toContain("40,909");
  });
});
