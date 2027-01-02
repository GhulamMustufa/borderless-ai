import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { betterCountries } from "@/lib/better-countries";
import { compareCountries } from "@/lib/compare";
import { DEMO_PRESETS, DEMO_RESULT } from "@/lib/demo";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import { bestPathway } from "@/lib/score-labels";
import type { VisaProfile } from "@/lib/types";

// P1 Step 1 gold tests (2 January 2027 report, P1-1 + P1-2).
// A blocked country must never look strong, and one sample = one number.

const strongNoEnglish: VisaProfile = {
  nationality: "Pakistan",
  targetRegion: "australia-new-zealand",
  age: 30,
  education: "master",
  yearsExperience: 6,
  fieldOfWork: "Software & IT",
  englishTest: "none",
  testScore: null,
  savingsUsd: 25000,
  goal: "pr",
};

const weakCanada: VisaProfile = {
  nationality: "Pakistan",
  targetRegion: "canada",
  age: 40,
  education: "high_school",
  yearsExperience: 0,
  fieldOfWork: "Retail",
  englishTest: "none",
  testScore: null,
  savingsUsd: 1000,
  goal: "work",
};

describe("P1-1 Australia score is honest", () => {
  it("age 30 + no English is not 100 and is capped low (blocked)", () => {
    const pathway = getPathwaysForRegion("australia-new-zealand")[0];
    const result = evaluateDomainRequirements(
      pathway,
      normalizeProfile(strongNoEnglish),
      [],
    );
    expect(result.blockingRequirements.length).toBeGreaterThan(0);
    expect(result.deterministicStatus).toBe("BLOCKED");
    expect(result.deterministicScore).not.toBe(100);
    expect(result.deterministicScore).toBeLessThanOrEqual(44);

    const australia = compareCountries(strongNoEnglish).find(
      (c) => c.country === "Australia",
    );
    expect(australia?.basicFit).not.toBe(100);
    expect(australia?.basicFit).toBeLessThanOrEqual(44);
    expect(australia?.blockerCount).toBeGreaterThan(0);
  });

  it("Australia rules: English has real points, degree + skills rules exist, total 100", () => {
    const pathway = getPathwaysForRegion("australia-new-zealand")[0];
    const total = pathway.requirements.reduce((s, r) => s + r.pointsAwarded, 0);
    expect(total).toBe(100);
    const english = pathway.requirements.find((r) => /english/i.test(r.description));
    expect(english?.pointsAwarded).toBeGreaterThan(0);
    expect(pathway.requirements.some((r) => /degree/i.test(r.description))).toBe(true);
    expect(
      pathway.requirements.some((r) => /tech|engineering|healthcare|skilled/i.test(r.description)),
    ).toBe(true);
    expect(pathway.requirements.length).toBeGreaterThan(2);
  });

  it("strong Australia profile with English still scores high", () => {
    const strong: VisaProfile = {
      ...strongNoEnglish,
      englishTest: "ielts",
      testScore: 7.5,
    };
    const pathway = getPathwaysForRegion("australia-new-zealand")[0];
    const result = evaluateDomainRequirements(pathway, normalizeProfile(strong), []);
    expect(result.blockingRequirements).toHaveLength(0);
    expect(result.deterministicScore).toBeGreaterThanOrEqual(70);
  });

  it("hard-rule fail caps any country low, not only Australia (Canada, no English)", () => {
    const canadaProfile: VisaProfile = { ...strongNoEnglish, targetRegion: "canada" };
    const pathway = getPathwaysForRegion("canada")[0];
    const result = evaluateDomainRequirements(
      pathway,
      normalizeProfile(canadaProfile),
      [],
    );
    expect(result.blockingRequirements.length).toBeGreaterThan(0);
    expect(result.deterministicScore).toBeLessThanOrEqual(44);
  });
});

describe("P1-1 blocked country is never suggested as better", () => {
  it("Australia blocked by English is not suggested", () => {
    const chosenCanada: VisaProfile = { ...strongNoEnglish, targetRegion: "canada" };
    const r = betterCountries(chosenCanada, 35, "BLOCKED");
    if (r.kind === "better") {
      expect(r.cards.map((c) => c.country)).not.toContain("Australia");
      for (const c of r.cards) expect(c.blockerCount).toBe(0);
    }
  });

  it("no suggested country has a hard blocker, for weak and mid profiles", () => {
    const profiles: VisaProfile[] = [
      weakCanada,
      { ...strongNoEnglish, targetRegion: "canada" },
      {
        nationality: "India",
        targetRegion: "uk",
        age: 32,
        education: "bachelor",
        yearsExperience: 8,
        fieldOfWork: "Software & IT",
        englishTest: "ielts",
        testScore: 7.5,
        savingsUsd: 18000,
        goal: "work",
      },
      {
        nationality: "Nigeria",
        targetRegion: "germany-nordics",
        age: 45,
        education: "high_school",
        yearsExperience: 2,
        fieldOfWork: "Retail",
        englishTest: "none",
        testScore: null,
        savingsUsd: 500,
        goal: "work",
      },
    ];
    for (const profile of profiles) {
      const r = betterCountries(profile, 30, "BLOCKED");
      if (r.kind === "better") {
        for (const c of r.cards) {
          expect(c.blockerCount, `${c.country} suggested while blocked`).toBe(0);
          expect(c.basicFit).not.toBeNull();
        }
      }
    }
  });
});

describe("P1-2 sample score is one number everywhere", () => {
  it("home sample score = sample result big score", () => {
    const best = bestPathway(DEMO_RESULT.pathways);
    expect(DEMO_RESULT.overall_score).toBe(best?.baseScore);
  });

  it("every sample preset: overall score = best route score", () => {
    for (const preset of DEMO_PRESETS) {
      const best = bestPathway(preset.result.pathways);
      expect(preset.result.overall_score, preset.id).toBe(best?.baseScore);
    }
  });

  it("result page shows no second Average number", () => {
    const page = readFileSync("app/results/page.tsx", "utf8");
    expect(page).not.toContain("Average:");
  });
});
