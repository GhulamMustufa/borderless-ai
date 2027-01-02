import { describe, expect, it } from "vitest";
import { simulatePathway } from "@/lib/simulate-pathway";
import type { RankedPathway, VisaProfile } from "@/lib/types";

// P1 trust round 2, blocker 2: the what-if sliders must not bypass the
// blocked cap. Blocked 44 + max sliders (English still failing) stays
// 44 BLOCKED. Fixing English with the slider may uncap.

const initial: VisaProfile = {
  nationality: "Pakistan",
  targetRegion: "australia-new-zealand",
  age: 30,
  education: "high_school",
  yearsExperience: 0,
  fieldOfWork: "Software & IT",
  englishTest: "none",
  testScore: null,
  savingsUsd: 0,
  goal: "pr",
};

const blockedAustralia: RankedPathway = {
  pathwayId: "au-skilled-independent",
  name: "Skilled Independent Visa (Subclass 189)",
  country: "Australia",
  status: "BLOCKED",
  baseScore: 44,
  maxScore: 100,
  scoreBreakdown: {
    eligibilityFit: 44,
    profileStrength: 20,
    evidenceQuality: 92,
    competitiveness: 20,
  },
  satisfiedRequirements: [],
  missingRequirements: [],
  blockingRequirements: [
    {
      id: "req-au-lang",
      type: "hard",
      description: "English test score: IELTS 6.0+ or TOEFL 72+.",
      pointsAwarded: 25,
      met: false,
      scoreImpact: 0,
    },
  ],
  marginalImprovements: [],
  reason: "English missing.",
  weaknesses: ["No English test"],
  documents: [],
  next_steps: [],
  citations: [],
  estimated_timeline: "",
  top_improvement: "Pass IELTS",
};

describe("what-if simulator respects the blocked cap", () => {
  it("max sliders while English still fails: stays capped 44 BLOCKED, never 100 ELIGIBLE", () => {
    const sim: VisaProfile = {
      ...initial,
      education: "phd",
      yearsExperience: 20,
      savingsUsd: 100000,
      // English unchanged: still no test, hard rule still failed.
    };
    const r = simulatePathway(blockedAustralia, initial, sim);
    expect(r.baseScore).toBeLessThanOrEqual(44);
    expect(r.status).toBe("BLOCKED");
    expect(r.scoreBreakdown.eligibilityFit).toBeLessThanOrEqual(44);
    expect(r.blockingRequirements.map((b) => b.id)).toContain("req-au-lang");
  });

  it("IELTS 5.5 on the slider still fails the 6.0 hard rule: capped BLOCKED", () => {
    const sim: VisaProfile = {
      ...initial,
      education: "phd",
      yearsExperience: 20,
      savingsUsd: 100000,
      englishTest: "ielts",
      testScore: 5.5,
    };
    const r = simulatePathway(blockedAustralia, initial, sim);
    expect(r.baseScore).toBeLessThanOrEqual(44);
    expect(r.status).toBe("BLOCKED");
  });

  it("fixing English with the slider uncaps the score and clears BLOCKED", () => {
    const sim: VisaProfile = {
      ...initial,
      education: "phd",
      yearsExperience: 20,
      savingsUsd: 100000,
      englishTest: "ielts",
      testScore: 8,
    };
    const r = simulatePathway(blockedAustralia, initial, sim);
    expect(r.blockingRequirements).toHaveLength(0);
    expect(r.baseScore).toBeGreaterThan(44);
    expect(r.status).not.toBe("BLOCKED");
  });

  it("unchanged answers keep a blocked route capped (old stored result cannot bypass)", () => {
    const stale: RankedPathway = { ...blockedAustralia, baseScore: 85, status: "ELIGIBLE" };
    const r = simulatePathway(stale, initial, initial);
    expect(r.baseScore).toBeLessThanOrEqual(44);
    expect(r.status).toBe("BLOCKED");
  });
});

describe("what-if simulator: age blocker cannot be slider-fixed", () => {
  it("age 46 + max sliders incl. IELTS 8: stays capped 44 BLOCKED (age under 45 hard rule)", () => {
    const older: VisaProfile = { ...initial, age: 46 };
    const sim: VisaProfile = {
      ...older,
      education: "phd",
      yearsExperience: 20,
      savingsUsd: 100000,
      englishTest: "ielts",
      testScore: 8,
    };
    const r = simulatePathway(blockedAustralia, older, sim);
    expect(r.baseScore).toBeLessThanOrEqual(44);
    expect(r.status).toBe("BLOCKED");
    expect(r.blockingRequirements.map((b) => b.id)).toContain("req-au-age");
  });
});

describe("sample presets stay one number through the simulator", () => {
  it("every preset: simulated best route score = overall_score (unchanged answers)", async () => {
    const { DEMO_PRESETS } = await import("@/lib/demo");
    const { bestPathway } = await import("@/lib/score-labels");
    for (const preset of DEMO_PRESETS) {
      const simulated = preset.result.pathways.map((p) =>
        simulatePathway(p, preset.result.profileSummary, preset.result.profileSummary),
      );
      expect(bestPathway(simulated)?.baseScore, preset.id).toBe(preset.result.overall_score);
    }
  });
});
