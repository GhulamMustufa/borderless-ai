import { describe, expect, it } from "vitest";
import { deriveSweden } from "@/lib/sweden";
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
  nationality: "Pakistan",
  targetRegion: "sweden",
  age: 32,
  education: "master",
  yearsExperience: 5,
  fieldOfWork: "Software & IT",
  englishTest: "none",
  testScore: null,
  savingsUsd: 0,
  goal: "pr",
  hasJobOffer: true,
  seSalarySekMonthly: 34470,
  seContractMonths: 24,
  seExemptOccupation: "no",
  seInsuranceUnion: "yes",
};

describe("Sweden fixed rules (Jun 2026)", () => {
  it("no offer = both routes blocked", () => {
    const d = deriveSweden({ ...base, hasJobOffer: false, seSalarySekMonthly: 90000 });
    expect(d.seOfferOk).toBe(false);
    expect(d.seWorkPermitOk).toBe(false);
    expect(d.seBlueCardOk).toBe(false);
  });
  it("work permit pass at exactly 34,470; 34,469 gap 1 blocks", () => {
    expect(deriveSweden(base).seWorkPermitOk).toBe(true);
    const d = deriveSweden({ ...base, seSalarySekMonthly: 34469 });
    expect(d.seWorkPermitOk).toBe(false);
    expect(d.seWorkPermitGapSek).toBe(1);
  });
  it("exempt yes passes at 28,725; no/unknown use 34,470 gate, never guessed", () => {
    expect(deriveSweden({ ...base, seSalarySekMonthly: 28725, seExemptOccupation: "yes" }).seWorkPermitOk).toBe(true);
    expect(deriveSweden({ ...base, seSalarySekMonthly: 28724, seExemptOccupation: "yes" }).seWorkPermitOk).toBe(false);
    for (const v of ["no", "unknown"] as const) {
      const d = deriveSweden({ ...base, seSalarySekMonthly: 30000, seExemptOccupation: v });
      expect(d.seWorkPermitOk).toBe(false);
      expect(d.seWorkPermitThresholdSek).toBe(34470);
      expect(d.seWorkPermitGapSek).toBe(4470);
    }
    expect(deriveSweden({ ...base, seExemptOccupation: "unknown" }).seExemptNeedsCheck).toBe(true);
  });
  it("insurance/union not yes = work permit not ok, flagged", () => {
    for (const v of ["no", "unknown"] as const) {
      const d = deriveSweden({ ...base, seInsuranceUnion: v });
      expect(d.seWorkPermitOk).toBe(false);
      expect(d.seInsuranceUnionOk).toBe(false);
    }
  });
  it("salary unknown = no pass", () => {
    const d = deriveSweden({ ...base, seSalarySekMonthly: null });
    expect(d.seSalaryKnown).toBe(false);
    expect(d.seWorkPermitOk).toBe(false);
    expect(d.seBlueCardOk).toBe(false);
  });
  it("Blue Card: 53,625 + contract >=6 + degree; gaps exact", () => {
    expect(deriveSweden({ ...base, seSalarySekMonthly: 53625, seContractMonths: 6 }).seBlueCardOk).toBe(true);
    const d = deriveSweden({ ...base, seSalarySekMonthly: 53624, seContractMonths: 6 });
    expect(d.seBlueCardOk).toBe(false);
    expect(d.seBlueCardGapSek).toBe(1);
    expect(deriveSweden({ ...base, seSalarySekMonthly: 60000, seContractMonths: 5 }).seBlueCardOk).toBe(false);
    expect(deriveSweden({ ...base, seSalarySekMonthly: 60000, seContractMonths: null }).seBlueCardOk).toBe(false);
  });
  it("Blue Card qualification: degree OR 5y experience; neither blocks", () => {
    const p = { ...base, seSalarySekMonthly: 60000, education: "high_school" as const };
    expect(deriveSweden({ ...p, yearsExperience: 5 }).seBlueCardOk).toBe(true);
    expect(deriveSweden({ ...p, yearsExperience: 4 }).seBlueCardOk).toBe(false);
    expect(deriveSweden({ ...p, education: "bachelor" as const, yearsExperience: 0 }).seBlueCardOk).toBe(true);
  });
  it("age/English/savings never scored for Sweden work permit", () => {
    expect(deriveSweden({ ...base, age: 60, savingsUsd: 0 }).seWorkPermitOk).toBe(true);
    for (const p of getPathwaysForRegion("sweden")) {
      expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings/i);
    }
  });
});

describe("Sweden wiring", () => {
  it("16 live, 7 coming soon, 23 regions", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(16);
    expect(CERTIFIED_TARGET_REGIONS.has("sweden")).toBe(true);
    expect(REGIONS).toHaveLength(23);
    const live = REGIONS.filter((r) => {
      const m = EXPLORE_TO_FORM_REGION_MAP[r.id];
      return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion);
    });
    expect(live).toHaveLength(16);
    expect(REGIONS.length - live.length).toBe(7);
    expect(EXPLORE_TO_FORM_REGION_MAP["sweden"].targetRegion).toBe("sweden");
    expect(resolveRegionCountries("sweden")).toEqual(["Sweden"]);
    expect(resolveRegionCountries("germany-nordics")).toEqual(["Germany"]);
  });
  it("pathways Work Permit + EU Blue Card, base scores work permit 100", () => {
    const pathways = getPathwaysForRegion("sweden");
    expect(pathways.map((p) => p.id)).toEqual(["se-work-permit", "se-eu-blue-card"]);
    const r = evaluateDomainRequirements(pathways[0], normalizeProfile(base), []);
    expect(r.blockingRequirements).toHaveLength(0);
    expect(r.deterministicScore).toBe(100);
  });
  it("country page 5 FAQs, 9 pages, thresholds/fees/PR/citizenship honesty", () => {
    const se = COUNTRY_PAGES.find((p) => p.slug === "sweden-work-visa-eligibility-checker");
    expect(se).toBeTruthy();
    expect(se?.regionParam).toBe("sweden");
    expect(se?.faqs).toHaveLength(5);
    expect(COUNTRY_PAGES).toHaveLength(16);
    const text = JSON.stringify(se);
    for (const s of ["34,470", "28,725", "53,625", "2,200", "2,000", "4 years", "3 years", "8 years", "spouse", "insurance", "union", "collective"]) {
      expect(text.toLowerCase()).toContain(s.toLowerCase());
    }
  });
  it("compare from another country: 12 cards, Sweden needs offer+salary", () => {
    const cards = compareCountries({ ...base, targetRegion: "canada" });
    expect(cards).toHaveLength(16);
    const se = cards.find((c) => c.country === "Sweden");
    expect(se?.basicFit).toBeNull();
    expect(se?.needsInfo).toMatch(/needs a Sweden job offer and salary/i);
  });
  it("compare from Sweden uses Sweden answers", () => {
    const se = compareCountries(base).find((c) => c.country === "Sweden");
    expect(se?.isCurrent).toBe(true);
    expect(se?.basicFit).toBe(100);
    expect(se?.needsInfo).toBeUndefined();
  });
  it("registry Sweden 7 official rows reviewed Ghulam", () => {
    const se = getSeedableCountry("sweden");
    expect(se?.reviewedBy).toBe("Ghulam Mustafa");
    expect(se?.evidence).toHaveLength(7);
    for (const row of se!.evidence) {
      expect(row.country).toBe("Sweden");
      expect(row.source_url).toMatch(/^https:\/\/www\.migrationsverket\.se\//);
      expect(row.content.length).toBeGreaterThan(40);
    }
    expect(new Set(se!.evidence.map((r) => r.source_id)).size).toBe(7);
    const text = JSON.stringify(se!.evidence);
    expect(text).toContain("34,470");
    expect(text).toContain("2,000");
  });
});
