import { describe, expect, it } from "vitest";
import { deriveNewZealand } from "@/lib/new-zealand";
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
  targetRegion: "new-zealand",
  age: 32,
  education: "master",
  yearsExperience: 5,
  fieldOfWork: "Software & IT",
  englishTest: "ielts",
  testScore: 7.0,
  savingsUsd: 20000,
  goal: "pr",
  hasJobOffer: true,
  nzAccreditedOffer: "yes",
  nzPayNzdHourly: 40,
  nzSkilledWorkYears: 1,
  nzQualificationPlace: "overseas",
  nzIqaStatus: "done",
  nzRegistration: false,
  nzGreenListTier1: "unknown",
};

describe("New Zealand SMC points (exact)", () => {
  it("overseas qualification points: bachelor 4, master 5, phd 6", () => {
    expect(deriveNewZealand({ ...base, education: "bachelor", nzSkilledWorkYears: 0 }).nzQualificationPoints).toBe(4);
    expect(deriveNewZealand({ ...base, nzSkilledWorkYears: 0 }).nzQualificationPoints).toBe(5);
    expect(deriveNewZealand({ ...base, education: "phd", nzSkilledWorkYears: 0 }).nzQualificationPoints).toBe(6);
    expect(deriveNewZealand({ ...base, education: "high_school", nzSkilledWorkYears: 0 }).nzQualificationPoints).toBe(0);
  });

  it("NZ qualification points: bachelor 5, master 6", () => {
    expect(deriveNewZealand({ ...base, education: "bachelor", nzQualificationPlace: "new_zealand" }).nzQualificationPoints).toBe(5);
    expect(deriveNewZealand({ ...base, nzQualificationPlace: "new_zealand" }).nzQualificationPoints).toBe(6);
  });

  it("master 5 + 1yr NZ work = 6 points, ok; bachelor 4 + 1yr = 5, gap 1", () => {
    const master = deriveNewZealand(base);
    expect(master.nzSmcPoints).toBe(6);
    expect(master.nzSmcPointsOk).toBe(true);
    const bachelor = deriveNewZealand({ ...base, education: "bachelor" });
    expect(bachelor.nzSmcPoints).toBe(5);
    expect(bachelor.nzSmcPointsOk).toBe(false);
    expect(bachelor.nzSmcPointsGap).toBe(1);
  });

  it("NZ work top-up bands: 1yr=1, 1.5yr=2, 2yr=3, overseas experience gives none", () => {
    expect(deriveNewZealand({ ...base, nzSkilledWorkYears: 0.5 }).nzWorkTopUpPoints).toBe(0);
    expect(deriveNewZealand({ ...base, nzSkilledWorkYears: 1 }).nzWorkTopUpPoints).toBe(1);
    expect(deriveNewZealand({ ...base, nzSkilledWorkYears: 1.5 }).nzWorkTopUpPoints).toBe(2);
    expect(deriveNewZealand({ ...base, nzSkilledWorkYears: 2 }).nzWorkTopUpPoints).toBe(3);
    expect(deriveNewZealand({ ...base, yearsExperience: 20, nzSkilledWorkYears: 0 }).nzWorkTopUpPoints).toBe(0);
  });

  it("income points: 52.50=3, 70=4, 105=6 (2026 threshold $35 from 9 Mar 2026)", () => {
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: 52.49 }).nzIncomePoints).toBe(0);
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: 52.5 }).nzIncomePoints).toBe(3);
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: 70 }).nzIncomePoints).toBe(4);
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: 105 }).nzIncomePoints).toBe(6);
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: null }).nzIncomePoints).toBe(0);
  });

  it("age 55 ok, 56 not; English IELTS 6.5 gate, TOEFL 79 gate", () => {
    expect(deriveNewZealand({ ...base, age: 55 }).nzAgeOk).toBe(true);
    expect(deriveNewZealand({ ...base, age: 56 }).nzAgeOk).toBe(false);
    expect(deriveNewZealand({ ...base, testScore: 6.5 }).nzEnglishOk).toBe(true);
    expect(deriveNewZealand({ ...base, testScore: 6.0 }).nzEnglishOk).toBe(false);
    expect(deriveNewZealand({ ...base, englishTest: "toefl", testScore: 79 }).nzEnglishOk).toBe(true);
    expect(deriveNewZealand({ ...base, englishTest: "none", testScore: null }).nzEnglishOk).toBe(false);
  });

  it("accredited offer + $35 pay gate; unknown is not ok", () => {
    expect(deriveNewZealand(base).nzOfferOk).toBe(true);
    expect(deriveNewZealand({ ...base, nzAccreditedOffer: "unknown" }).nzOfferOk).toBe(false);
    expect(deriveNewZealand({ ...base, nzAccreditedOffer: "no" }).nzOfferOk).toBe(false);
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: 35 }).nzPayMeetsThreshold).toBe(true);
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: 34.99 }).nzPayMeetsThreshold).toBe(false);
    expect(deriveNewZealand({ ...base, nzPayNzdHourly: null }).nzPayKnown).toBe(false);
  });

  it("AEWV skill one-of: 2yr exp OR degree OR $70/hr OR Green List", () => {
    expect(deriveNewZealand({ ...base, education: "high_school", yearsExperience: 2, nzPayNzdHourly: 30 }).nzAewvSkillOk).toBe(true);
    expect(deriveNewZealand({ ...base, education: "bachelor", yearsExperience: 0, nzPayNzdHourly: 30 }).nzAewvSkillOk).toBe(true);
    expect(deriveNewZealand({ ...base, education: "high_school", yearsExperience: 0, nzPayNzdHourly: 70 }).nzAewvSkillOk).toBe(true);
    expect(deriveNewZealand({ ...base, education: "high_school", yearsExperience: 1, nzPayNzdHourly: 30, nzGreenListTier1: "no" }).nzAewvSkillOk).toBe(false);
  });

  it("Green List Tier 1 only when user says yes — never guessed from job title", () => {
    expect(deriveNewZealand({ ...base, nzGreenListTier1: "yes" }).nzGreenListOk).toBe(true);
    expect(deriveNewZealand({ ...base, fieldOfWork: "Registered Nurse", nzGreenListTier1: "unknown" }).nzGreenListOk).toBe(false);
  });
});

describe("Australia / New Zealand split", () => {
  it("11 live, 9 coming soon, 20 regions (Sweden added PR15)", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(11);
    expect(CERTIFIED_TARGET_REGIONS.has("new-zealand")).toBe(true);
    expect(REGIONS).toHaveLength(20);
    const live = REGIONS.filter((r) => {
      const m = EXPLORE_TO_FORM_REGION_MAP[r.id];
      return m && CERTIFIED_TARGET_REGIONS.has(m.targetRegion);
    });
    expect(live).toHaveLength(11);
  });

  it("old anz / australia-new-zealand links map to Australia only; NZ separate", () => {
    expect(EXPLORE_TO_FORM_REGION_MAP["anz"].targetRegion).toBe("australia-new-zealand");
    expect(EXPLORE_TO_FORM_REGION_MAP["anz"].label).toBe("Australia");
    expect(EXPLORE_TO_FORM_REGION_MAP["australia"].targetRegion).toBe("australia-new-zealand");
    expect(EXPLORE_TO_FORM_REGION_MAP["new-zealand"].targetRegion).toBe("new-zealand");
    expect(resolveRegionCountries("australia-new-zealand")).toEqual(["Australia"]);
    expect(resolveRegionCountries("new-zealand")).toEqual(["New Zealand"]);
    const au = REGIONS.find((r) => r.id === "australia");
    expect(au?.name).toBe("Australia");
    expect(au?.countries).toEqual(["Australia"]);
    const nz = REGIONS.find((r) => r.id === "new-zealand");
    expect(nz?.countries).toEqual(["New Zealand"]);
  });

  it("NZ pathways scored, savings never a requirement", () => {
    const pathways = getPathwaysForRegion("new-zealand");
    expect(pathways.map((p) => p.id)).toEqual([
      "nz-smc-points",
      "nz-green-list-tier1",
      "nz-aewv",
    ]);
    for (const p of pathways) {
      expect(JSON.stringify(p.requirements)).not.toMatch(/savings/i);
      expect(p.country).toBe("New Zealand");
    }
    const smc = pathways[0];
    const result = evaluateDomainRequirements(smc, normalizeProfile(base), []);
    expect(result.blockingRequirements).toHaveLength(0);
    expect(result.deterministicScore).toBe(100);
  });

  it("country page exists with 5 FAQs; Australia page no longer promises NZ", () => {
    const nz = COUNTRY_PAGES.find((p) => p.slug === "new-zealand-work-visa-eligibility-checker");
    expect(nz).toBeTruthy();
    expect(nz?.regionParam).toBe("new-zealand");
    expect(nz?.faqs).toHaveLength(5);
    expect(COUNTRY_PAGES).toHaveLength(11);
    const au = COUNTRY_PAGES.find((p) => p.country === "Australia");
    expect(JSON.stringify(au)).not.toMatch(/does not promise a separate New Zealand|labelled Australia \/ New Zealand/);
  });
});

describe("New Zealand compare + evidence registry", () => {
  it("compare from another country: 11 cards, NZ needs offer/pay, no fake number", () => {
    const canada: VisaProfile = { ...base, targetRegion: "canada", hasJobOffer: false };
    const cards = compareCountries(canada);
    expect(cards).toHaveLength(11);
    const nz = cards.find((c) => c.country === "New Zealand");
    expect(nz?.basicFit).toBeNull();
    expect(nz?.needsInfo).toMatch(/needs.*NZ|New Zealand job offer/i);
  });

  it("compare from NZ check uses NZ answers", () => {
    const cards = compareCountries(base);
    const nz = cards.find((c) => c.country === "New Zealand");
    expect(nz?.isCurrent).toBe(true);
    expect(nz?.basicFit).toBe(100);
    expect(nz?.needsInfo).toBeUndefined();
  });

  it("registry: NZ entry, 7 official INZ rows, reviewed by Ghulam Mustafa", () => {
    const nz = getSeedableCountry("new-zealand");
    expect(nz).toBeTruthy();
    expect(nz?.reviewedBy).toBe("Ghulam Mustafa");
    expect(nz?.evidence).toHaveLength(7);
    for (const row of nz!.evidence) {
      expect(row.country).toBe("New Zealand");
      expect(row.source_url).toMatch(/^https:\/\/www\.immigration\.govt\.nz\//);
    }
    expect(new Set(nz!.evidence.map((r) => r.source_id)).size).toBe(7);
  });
});
