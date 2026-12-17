import { describe, expect, it } from "vitest";
import {
  bestPathway,
  doThisFirst,
  scoreBand,
  statusLabel,
} from "@/lib/score-labels";
import { submissionKey, isValidSubmissionKey } from "@/lib/idempotency";

describe("scoreBand", () => {
  it("green strong, amber mid, red low", () => {
    expect(scoreBand(88).name).toBe("strong");
    expect(scoreBand(70).name).toBe("strong");
    expect(scoreBand(58).name).toBe("mid");
    expect(scoreBand(45).name).toBe("mid");
    expect(scoreBand(20).name).toBe("low");
    expect(scoreBand(0).barClass).toContain("rose");
  });
});

describe("bestPathway + doThisFirst", () => {
  const routes = [
    { name: "Orientation Year", baseScore: 20, next_steps: ["Graduate first"] },
    {
      name: "Highly Skilled Migrant",
      baseScore: 95,
      next_steps: ["Ask the company to apply for your permit"],
      blockingRequirements: [{ description: "Approved company needed" }],
    },
    { name: "EU Blue Card", baseScore: 60, next_steps: [] },
  ] as any[];

  it("headline is best route, not the average", () => {
    expect(bestPathway(routes)?.name).toBe("Highly Skilled Migrant");
    expect(bestPathway([])).toBeNull();
  });

  it("do this first comes from best route next step", () => {
    expect(doThisFirst(routes)).toContain("Ask the company");
    expect(doThisFirst([])).toBeNull();
  });
});

describe("statusLabel easy words", () => {
  it("never says Not Eligible Yet", () => {
    expect(statusLabel("BLOCKED")).toBe("Not ready yet");
    expect(statusLabel("ELIGIBLE")).toBe("Strong match");
    expect(statusLabel("CONDITIONALLY_ELIGIBLE")).toBe("Possible — some items still needed");
  });
});

describe("submissionKey double-save guard", () => {
  const profile = { nationality: "Pakistan", targetRegion: "canada", age: 29 };
  it("same answers same day = same key (retry safe)", () => {
    expect(submissionKey(profile, "2026-12-18")).toBe(
      submissionKey({ ...profile }, "2026-12-18"),
    );
  });
  it("changed answers or new day = new key", () => {
    expect(submissionKey(profile, "2026-12-18")).not.toBe(
      submissionKey({ ...profile, age: 30 }, "2026-12-18"),
    );
    expect(submissionKey(profile, "2026-12-18")).not.toBe(
      submissionKey(profile, "2026-12-19"),
    );
  });
  it("validates key shape, rejects junk", () => {
    expect(isValidSubmissionKey(submissionKey(profile, "2026-12-18"))).toBe(true);
    expect(isValidSubmissionKey("'; DROP TABLE--")).toBe(false);
    expect(isValidSubmissionKey("")).toBe(false);
    expect(isValidSubmissionKey(undefined)).toBe(false);
  });
});
