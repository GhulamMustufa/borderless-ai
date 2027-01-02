import { beforeEach, describe, expect, it, vi } from "vitest";
import { betterCountries } from "@/lib/better-countries";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { AUSTRALIA_EVIDENCE } from "@/lib/live-countries-evidence-data";
import { normalizeProfile } from "@/lib/profile";
import type { Evidence, TargetRegion, VisaProfile } from "@/lib/types";

// P1 trust round 2 gold tests (reviewer BLOCKED on d3cd9fc).
// 1) IELTS 5.5 must not pass an IELTS 6.0+ hard rule.
// 3) Sponsorship-blocked routes are capped like every blocked route.
// 4) Australia 45 (English + age only) is not ELIGIBLE.
// Plus: skills word boundaries, AU evidence summary matches AU rules.

const mockRetrieveEvidence = vi.fn();
const mockGenerateAiText = vi.fn();

vi.mock("@/lib/evidence", () => ({
  retrieveEvidence: (...args: unknown[]) => mockRetrieveEvidence(...args),
  EvidenceUnavailableError: class EvidenceUnavailableError extends Error {
    code: string;
    constructor(message: string, code = "EVIDENCE_UNAVAILABLE") {
      super(message);
      this.name = "EvidenceUnavailableError";
      this.code = code;
    }
  },
}));

vi.mock("@/lib/ai-provider", () => ({
  generateAiText: (...args: unknown[]) => mockGenerateAiText(...args),
  aiModelName: () => "mock-model",
  hasAiProvider: () => true,
  AI_UNAVAILABLE_MESSAGE: "AI unavailable",
}));

import { runVisaAssessment } from "@/lib/orchestrator";

const strong: VisaProfile = {
  nationality: "Pakistan",
  targetRegion: "australia-new-zealand",
  age: 30,
  education: "master",
  yearsExperience: 6,
  fieldOfWork: "Software & IT",
  englishTest: "ielts",
  testScore: 7.5,
  savingsUsd: 25000,
  goal: "pr",
};

function evalRegion(region: TargetRegion, profile: VisaProfile) {
  const pathway = getPathwaysForRegion(region)[0];
  return evaluateDomainRequirements(
    pathway,
    normalizeProfile({ ...profile, targetRegion: region }),
    [],
  );
}

describe("round2-1 IELTS 6.0+ hard rule uses the raw score (AU + Canada)", () => {
  it.each([
    ["australia-new-zealand", "req-au-lang"],
    ["canada", "req-ca-lang"],
  ] as const)("%s: IELTS 5.5 is blocked and capped, never 100", (region, reqId) => {
    const r = evalRegion(region, { ...strong, englishTest: "ielts", testScore: 5.5 });
    expect(r.blockingRequirements.map((b) => b.id)).toContain(reqId);
    expect(r.deterministicStatus).toBe("BLOCKED");
    expect(r.deterministicScore).toBeLessThanOrEqual(44);
    expect(r.deterministicScore).not.toBe(100);
  });

  it.each([["australia-new-zealand"], ["canada"]] as const)(
    "%s: IELTS 6.0 passes the English hard rule",
    (region) => {
      const r = evalRegion(region, { ...strong, englishTest: "ielts", testScore: 6.0 });
      expect(r.blockingRequirements).toHaveLength(0);
      expect(r.deterministicStatus).not.toBe("BLOCKED");
    },
  );

  it.each([["australia-new-zealand"], ["canada"]] as const)(
    "%s: TOEFL 71 blocked/capped, TOEFL 72 passes",
    (region) => {
      const below = evalRegion(region, { ...strong, englishTest: "toefl", testScore: 71 });
      expect(below.deterministicStatus).toBe("BLOCKED");
      expect(below.deterministicScore).toBeLessThanOrEqual(44);
      const at = evalRegion(region, { ...strong, englishTest: "toefl", testScore: 72 });
      expect(at.blockingRequirements).toHaveLength(0);
    },
  );

  it("compare basic fit: IELTS 5.5 Australia and Canada are capped low", () => {
    const cards = compareCountries({ ...strong, englishTest: "ielts", testScore: 5.5 });
    for (const country of ["Australia", "Canada"]) {
      const card = cards.find((c) => c.country === country);
      expect(card?.basicFit, country).toBeLessThanOrEqual(44);
      expect(card?.blockerCount, country).toBeGreaterThan(0);
    }
  });
});

describe("round2-4 Australia needs more than English + age", () => {
  const englishAgeOnly: VisaProfile = {
    ...strong,
    education: "high_school",
    yearsExperience: 0,
    fieldOfWork: "Retail",
    englishTest: "ielts",
    testScore: 6.0,
  };

  it("score 45 with no degree/experience/skills is CONDITIONALLY_ELIGIBLE, not ELIGIBLE", () => {
    const pathway = getPathwaysForRegion("australia-new-zealand")[0];
    expect(pathway.baseScoreThreshold).toBe(65);
    const r = evalRegion("australia-new-zealand", englishAgeOnly);
    expect(r.blockingRequirements).toHaveLength(0);
    expect(r.deterministicScore).toBe(45);
    expect(r.deterministicStatus).toBe("CONDITIONALLY_ELIGIBLE");
  });

  it("strong Australia sample still passes ELIGIBLE at/above threshold", () => {
    const r = evalRegion("australia-new-zealand", strong);
    expect(r.deterministicScore).toBeGreaterThanOrEqual(65);
    expect(r.deterministicStatus).toBe("ELIGIBLE");
  });

  it("below-threshold Australia is never suggested as better for you", () => {
    // Chosen Canada is blocked for this profile shape; Australia sits at
    // 45 (below its 65 threshold) and must not be sold as "better".
    const r = betterCountries(
      { ...englishAgeOnly, targetRegion: "canada", englishTest: "ielts", testScore: 6.0 },
      35,
      "BLOCKED",
    );
    if (r.kind === "better") {
      expect(r.cards.map((c) => c.country)).not.toContain("Australia");
      for (const c of r.cards) {
        expect(c.blockerCount).toBe(0);
        expect(c.meetsThreshold).toBe(true);
      }
    }
    const au = compareCountries(englishAgeOnly).find((c) => c.country === "Australia");
    expect(au?.basicFit).toBe(45);
    expect(au?.meetsThreshold).toBe(false);
  });
});

describe("round2 should-fix: skills word boundaries", () => {
  it("'Sciences & Research' counts as skilled, 'Retail' does not", () => {
    expect(normalizeProfile({ ...strong, fieldOfWork: "Sciences & Research" }).isSTEM).toBe(true);
    const retail = normalizeProfile({ ...strong, fieldOfWork: "Retail" });
    expect(retail.isSTEM).toBe(false);
    expect(retail.isHealthcare).toBe(false);
  });

  it("existing skilled fields still count", () => {
    for (const field of ["Software & IT", "Engineering & Architecture", "AI/ML Engineering", "Healthcare & Medical"]) {
      const n = normalizeProfile({ ...strong, fieldOfWork: field });
      expect(n.isSTEM || n.isHealthcare, field).toBe(true);
    }
  });
});

describe("round2 should-fix: AU evidence summary matches AU checker rules", () => {
  it("mentions degree, experience and skilled job, not only English + age", () => {
    const text = AUSTRALIA_EVIDENCE.map((e) => e.content).join(" ");
    expect(text).toMatch(/IELTS 6\.0\+/);
    expect(text).toMatch(/degree/i);
    expect(text).toMatch(/3 years/);
    expect(text).toMatch(/skilled job|tech, engineering, science, or healthcare/i);
  });
});

describe("round2-3 orchestrator caps every hard-blocked route (no sponsorship exception)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const cases: Array<{
    region: TargetRegion;
    country: string;
    pathwayName: string;
  }> = [
    { region: "uk", country: "UK", pathwayName: "Skilled Worker Visa" },
    { region: "usa", country: "USA", pathwayName: "H-1B Specialty Occupation" },
    { region: "germany-nordics", country: "Germany", pathwayName: "EU Blue Card" },
    { region: "netherlands", country: "Netherlands", pathwayName: "Highly Skilled Migrant" },
  ];

  it.each(cases)(
    "$country: AI score 85 with only sponsorship/job blockers becomes BLOCKED capped 44",
    async ({ region, country, pathwayName }) => {
      const pathway = getPathwaysForRegion(region).find((p) =>
        p.name.toLowerCase().includes(pathwayName.split(" ")[0].toLowerCase()),
      );
      const name = pathway?.name ?? pathwayName;
      const evidence: Evidence[] = [
        {
          id: "ev-1",
          source_id: "ev-1",
          authority_tier: 1,
          country,
          jurisdiction: "National",
          pathway: name,
          claim_type: "eligibility_requirement",
          retrieved_at: new Date().toISOString(),
          source_url: "https://www.gov.uk/skilled-worker-visa",
          source_title: "Official page",
          verification_status: "VERIFIED",
          content_hash: "abc",
          content: "Official summary.",
        },
      ];
      mockRetrieveEvidence.mockResolvedValue(evidence);
      mockGenerateAiText.mockResolvedValue({
        text: JSON.stringify({
          summary: "Strong profile.",
          pathways: [
            {
              name,
              country,
              baseScore: 85,
              reason: "Strong profile.",
              weaknesses: ["No sponsor yet"],
              documents: ["Passport"],
              next_steps: ["Find a sponsor"],
              citations: [{ title: "Official page", url: "https://www.gov.uk/skilled-worker-visa" }],
              estimated_timeline: "3 months",
              top_improvement: "Get a sponsor",
              eligibilityStatus: "CONDITIONALLY_ELIGIBLE",
              source_freshness: "VERIFIED",
            },
          ],
        }),
        model: "mock-model",
        provider: "mock",
        promptTokens: 1,
        completionTokens: 1,
      });

      const profile: VisaProfile = {
        ...strong,
        targetRegion: region,
        goal: "work",
        hasJobOffer: false,
      };
      const { response } = await runVisaAssessment(profile, `req-${region}`);
      const top = response.pathways[0];
      expect(top.blockingRequirements.length, country).toBeGreaterThan(0);
      expect(top.status, country).toBe("BLOCKED");
      expect(top.baseScore, country).toBeLessThanOrEqual(44);
      expect(response.overall_score, country).toBeLessThanOrEqual(44);
    },
  );
});

describe("round2 QA: one number on dashboard + history (no Average second score)", () => {
  it("dashboard and history show best route only, no average anywhere", async () => {
    const { readFileSync } = await import("node:fs");
    for (const file of ["app/dashboard/page.tsx", "app/history/page.tsx", "app/results/page.tsx"]) {
      const src = readFileSync(file, "utf8");
      expect(src, file).not.toMatch(/average|avgScore|>\s*avg\s*</i);
    }
    const history = readFileSync("app/history/page.tsx", "utf8");
    expect(history).toMatch(/best/i);
    const dashboard = readFileSync("app/dashboard/page.tsx", "utf8");
    expect(dashboard).toMatch(/best/i);
  });
});
