import { describe, expect, it } from "vitest";
import {
  isOwnerEmail,
  NETHERLANDS_EVIDENCE,
  OWNER_EMAIL,
} from "@/lib/netherlands-evidence-data";

describe("owner gate for Netherlands evidence seeding", () => {
  it("allows only the owner email", () => {
    expect(isOwnerEmail(OWNER_EMAIL)).toBe(true);
    expect(isOwnerEmail("  GhulamMustafa.MF@gmail.com ")).toBe(true);
  });

  it("denies any other signed-in email", () => {
    expect(isOwnerEmail("someone.else@gmail.com")).toBe(false);
    expect(isOwnerEmail("ghulammustafa.mf@gmail.com.evil.example")).toBe(false);
    expect(isOwnerEmail("")).toBe(false);
  });

  it("denies signed-out / missing email", () => {
    expect(isOwnerEmail(null)).toBe(false);
    expect(isOwnerEmail(undefined)).toBe(false);
  });
});

describe("Netherlands evidence rows", () => {
  it("has exactly the 5 reviewed IND rows with unique source ids", () => {
    expect(NETHERLANDS_EVIDENCE).toHaveLength(5);
    const ids = NETHERLANDS_EVIDENCE.map((r) => r.source_id);
    expect(new Set(ids).size).toBe(5);
    expect(ids).toContain("ind-nl-hsm-salary-2026");
  });

  it("every row is official IND, tier 1, Netherlands, with content", () => {
    for (const row of NETHERLANDS_EVIDENCE) {
      expect(row.country).toBe("Netherlands");
      expect(row.authority_tier).toBe(1);
      expect(row.source_url.startsWith("https://ind.nl/")).toBe(true);
      expect(row.content.length).toBeGreaterThan(80);
    }
  });

  it("2026 salary rows carry the year-bounded effective dates", () => {
    const salary = NETHERLANDS_EVIDENCE.find(
      (r) => r.source_id === "ind-nl-hsm-salary-2026",
    );
    expect(salary?.effective_from).toBe("2026-01-01T00:00:00Z");
    expect(salary?.effective_until).toBe("2026-12-31T23:59:59Z");
    expect(salary?.content).toContain("5,942");
    expect(salary?.content).toContain("4,357");
    expect(salary?.content).toContain("3,122");
  });
});
