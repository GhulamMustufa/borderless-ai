import { describe, expect, it } from "vitest";
import { deriveNetherlands, netherlandsSalaryThreshold } from "@/lib/netherlands";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import type { VisaProfile } from "@/lib/types";

const base: VisaProfile = {
  nationality: "Pakistan",
  targetRegion: "netherlands",
  age: 32,
  education: "master",
  yearsExperience: 5,
  fieldOfWork: "Software & IT",
  englishTest: "ielts",
  testScore: 7.0,
  savingsUsd: 20000,
  goal: "work",
  hasJobOffer: true,
  nlSalaryEurMonthly: 6300,
  nlRecognisedSponsor: "yes",
  graduationYear: 2018,
  graduationPlace: "other",
  degreeEnglishTaught: true,
};

describe("Netherlands salary thresholds 2027 (IND, checked 2 January 2027)", () => {
  it("uses age bands", () => {
    expect(netherlandsSalaryThreshold({ age: 29 }, false)).toBe(4523);
    expect(netherlandsSalaryThreshold({ age: 30 }, false)).toBe(6168);
    expect(netherlandsSalaryThreshold({ age: 45 }, false)).toBe(6168);
  });

  it("reduced threshold for qualifying recent graduate", () => {
    const p: VisaProfile = {
      ...base,
      age: 28,
      graduationYear: 2025,
      graduationPlace: "foreign_top200",
      nlSalaryEurMonthly: 3300,
    };
    const d = deriveNetherlands(p, 2026);
    expect(d.nlOrientationEligible).toBe(true);
    expect(d.nlSalaryThreshold).toBe(3241);
    expect(d.nlSalaryMeetsThreshold).toBe(true);
  });

  it("salary below threshold does not pass; unknown salary does not pass", () => {
    expect(deriveNetherlands({ ...base, nlSalaryEurMonthly: 5000 }, 2026).nlSalaryMeetsThreshold).toBe(false);
    const unknown = deriveNetherlands({ ...base, nlSalaryEurMonthly: null }, 2026);
    expect(unknown.nlSalaryKnown).toBe(false);
    expect(unknown.nlSalaryMeetsThreshold).toBe(false);
  });

  it("sponsor unknown/no is not ok", () => {
    expect(deriveNetherlands({ ...base, nlRecognisedSponsor: "unknown" }, 2026).nlSponsorOk).toBe(false);
    expect(deriveNetherlands({ ...base, nlRecognisedSponsor: "no" }, 2026).nlSponsorOk).toBe(false);
    expect(deriveNetherlands(base, 2026).nlSponsorOk).toBe(true);
  });
});

describe("Netherlands orientation year", () => {
  it("foreign bachelor does not qualify, foreign master top200 does", () => {
    const bachelor = deriveNetherlands(
      { ...base, education: "bachelor", graduationYear: 2025, graduationPlace: "foreign_top200" },
      2026,
    );
    expect(bachelor.nlOrientationDegreeOk).toBe(false);
    const master = deriveNetherlands(
      { ...base, graduationYear: 2024, graduationPlace: "foreign_top200" },
      2026,
    );
    expect(master.nlOrientationEligible).toBe(true);
  });

  it("window closes after 3 years", () => {
    const old = deriveNetherlands(
      { ...base, graduationYear: 2022, graduationPlace: "netherlands" },
      2026,
    );
    expect(old.nlOrientationWithin3Years).toBe(false);
    expect(old.nlOrientationEligible).toBe(false);
  });

  it("foreign route needs IELTS 6 or English-taught degree", () => {
    const noEnglish = deriveNetherlands(
      {
        ...base,
        graduationYear: 2025,
        graduationPlace: "foreign_top200",
        englishTest: "none",
        testScore: null,
        degreeEnglishTaught: false,
      },
      2026,
    );
    expect(noEnglish.nlOrientationEnglishOk).toBe(false);
    const taught = deriveNetherlands(
      {
        ...base,
        graduationYear: 2025,
        graduationPlace: "foreign_top200",
        englishTest: "none",
        testScore: null,
        degreeEnglishTaught: true,
      },
      2026,
    );
    expect(taught.nlOrientationEnglishOk).toBe(true);
  });
});

describe("Netherlands pathways + compare", () => {
  it("has HSM and Orientation pathways, savings not a requirement", () => {
    const pathways = getPathwaysForRegion("netherlands");
    expect(pathways.map((p) => p.id)).toEqual([
      "nl-highly-skilled-migrant",
      "nl-orientation-year",
    ]);
    for (const p of pathways) {
      expect(JSON.stringify(p.requirements)).not.toMatch(/savings/i);
    }
    const hsm = pathways[0];
    const result = evaluateDomainRequirements(hsm, normalizeProfile(base), []);
    expect(result.blockingRequirements).toHaveLength(0);
    expect(result.deterministicScore).toBe(100);
  });

  it("compare from another country: Netherlands needs salary, no fake number", () => {
    const canada: VisaProfile = { ...base, targetRegion: "canada", hasJobOffer: false };
    const cards = compareCountries(canada);
    expect(cards).toHaveLength(16);
    const nl = cards.find((c) => c.country === "Netherlands");
    expect(nl).toBeTruthy();
    // Best NL pathway may be orientation for a recent graduate; this profile
    // graduated 2018, so HSM is best and salary is unknown.
    expect(nl?.basicFit).toBeNull();
    expect(nl?.needsInfo).toMatch(/Salary needed/);
    expect(nl?.blocker).toMatch(/Salary needed/);
  });

  it("compare from Netherlands check uses the salary given", () => {
    const cards = compareCountries(base);
    const nl = cards.find((c) => c.country === "Netherlands");
    expect(nl?.isCurrent).toBe(true);
    expect(nl?.basicFit).toBe(100);
    expect(nl?.needsInfo).toBeUndefined();
  });
});
