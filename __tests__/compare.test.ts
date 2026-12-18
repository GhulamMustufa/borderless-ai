import { describe, expect, it } from "vitest";
import { compareCountries } from "@/lib/compare";
import type { VisaProfile } from "@/lib/types";

const strongCanada: VisaProfile = {
  nationality: "India",
  targetRegion: "canada",
  age: 29,
  education: "master",
  yearsExperience: 6,
  fieldOfWork: "Software & IT",
  englishTest: "ielts",
  testScore: 8.0,
  savingsUsd: 25000,
  goal: "pr",
};

describe("compareCountries", () => {
  it("ranks all 16 live countries and flags the checked one", () => {
    const cards = compareCountries(strongCanada);
    expect(cards).toHaveLength(16);
    expect(cards.map((c) => c.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    expect(cards.find((c) => c.isCurrent)?.country).toBe("Canada");
    // No basic blockers for Canada/Australia with this profile; they lead.
    expect(cards.slice(0, 2).map((c) => c.country).sort()).toEqual(["Australia", "Canada"]);
    expect(cards[0].blockerCount).toBe(0);
    // Job-offer countries are blocked without an offer there.
    for (const country of ["UK", "USA", "Germany"]) {
      const card = cards.find((c) => c.country === country);
      expect(card?.blockerCount).toBeGreaterThan(0);
      expect(card?.blocker).toBeTruthy();
    }
  });

  it("counts a job offer only for the checked country", () => {
    const ukWithOffer: VisaProfile = {
      ...strongCanada,
      targetRegion: "uk",
      hasJobOffer: true,
      goal: "work",
    };
    const cards = compareCountries(ukWithOffer);
    expect(cards.find((c) => c.country === "UK")?.blockerCount).toBe(0);
    expect(cards.find((c) => c.country === "USA")?.blockerCount).toBeGreaterThan(0);
    expect(cards.find((c) => c.country === "Germany")?.blockerCount).toBeGreaterThan(0);
  });

  it("shows blockers and a next step for a weak profile", () => {
    const weak: VisaProfile = {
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
    const cards = compareCountries(weak);
    expect(cards).toHaveLength(16);
    for (const card of cards) {
      if (card.basicFit != null) {
        expect(card.basicFit).toBeGreaterThanOrEqual(0);
        expect(card.basicFit).toBeLessThanOrEqual(100);
      }
      expect(card.nextStep.length).toBeGreaterThan(0);
      expect(card.rulesMet + card.missingRules.length).toBe(card.rulesTotal);
    }
    expect(cards.find((c) => c.country === "Canada")?.blocker).toBeTruthy();
  });
});
