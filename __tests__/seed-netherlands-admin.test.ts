import { describe, expect, it } from "vitest";
import { vi } from "vitest";
import {
  getSeedableCountry,
  isOwnerEmail,
  OWNER_EMAIL,
  SEEDABLE_COUNTRIES,
} from "@/lib/evidence-seed-registry";
import { NETHERLANDS_EVIDENCE } from "@/lib/netherlands-evidence-data";

describe("owner gate for country evidence seeding", () => {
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

describe("evidence seed registry", () => {
  it("lists Netherlands with its 5 IND rows", () => {
    const netherlands = getSeedableCountry("netherlands");
    expect(netherlands?.name).toBe("Netherlands");
    expect(netherlands?.evidence).toHaveLength(5);
    expect(netherlands?.evidence).toBe(NETHERLANDS_EVIDENCE);
    expect(netherlands?.reviewedBy).toBe("Ghulam Mustafa");
    expect(SEEDABLE_COUNTRIES.map((c) => c.id)).toContain("netherlands");
  });

  it("rejects unknown or missing countries", () => {
    expect(getSeedableCountry("atlantis")).toBeUndefined();
    expect(getSeedableCountry("")).toBeUndefined();
    expect(getSeedableCountry(undefined)).toBeUndefined();
    expect(getSeedableCountry(null)).toBeUndefined();
    expect(getSeedableCountry(42)).toBeUndefined();
    expect(getSeedableCountry({ country: "netherlands" })).toBeUndefined();
  });

  it("every registered country has unique ids and source ids", () => {
    const countryIds = SEEDABLE_COUNTRIES.map((c) => c.id);
    expect(new Set(countryIds).size).toBe(countryIds.length);
    for (const country of SEEDABLE_COUNTRIES) {
      expect(country.evidence.length).toBeGreaterThan(0);
      const sourceIds = country.evidence.map((r) => r.source_id);
      expect(new Set(sourceIds).size).toBe(sourceIds.length);
      for (const row of country.evidence) {
        expect(row.source_url.startsWith("https://")).toBe(true);
      }
    }
  });
});

describe("old Netherlands admin link", () => {
  it("redirects to the all-countries seed page", async () => {
    vi.resetModules();
    vi.doMock("next/navigation", () => ({
      redirect: (url: string) => {
        throw new Error(`REDIRECT:${url}`);
      },
    }));
    const page = await import("@/app/admin/seed-netherlands/page");
    expect(() => page.default()).toThrow("REDIRECT:/admin/seed-evidence");
    vi.doUnmock("next/navigation");
  });
});

import {
  buildSeedRequestInit,
  seedErrorMessage,
  shouldRetrySeed,
} from "@/lib/seed-evidence-client";

describe("seed request session token (17 Dec 2026 401 bug)", () => {
  it("sends the Clerk token as Bearer with same-origin credentials", () => {
    const init = buildSeedRequestInit("netherlands", "test-token");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("same-origin");
    expect(init.headers).toMatchObject({
      "Content-Type": "application/json",
      Authorization: "Bearer test-token",
    });
    expect(JSON.parse(init.body as string)).toEqual({
      country: "netherlands",
    });
  });

  it("retries exactly once and only on 401", () => {
    expect(shouldRetrySeed(401, 0)).toBe(true);
    expect(shouldRetrySeed(401, 1)).toBe(false);
    expect(shouldRetrySeed(403, 0)).toBe(false);
    expect(shouldRetrySeed(200, 0)).toBe(false);
    expect(shouldRetrySeed(500, 0)).toBe(false);
  });

  it("distinguishes session-not-received from owner-only", () => {
    expect(seedErrorMessage(401, {}, "Netherlands")).toContain(
      "did not reach the server",
    );
    expect(seedErrorMessage(403, {}, "Netherlands")).toContain("site owner");
    expect(
      seedErrorMessage(401, { error: "Server said this." }, "Netherlands"),
    ).toBe("Server said this.");
  });
});
