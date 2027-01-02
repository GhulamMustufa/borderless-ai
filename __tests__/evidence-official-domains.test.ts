import { describe, expect, it } from "vitest";
import { isEligibleAuthority, isEvidenceEligible } from "../lib/evidence";
import { SEEDABLE_COUNTRIES } from "../lib/evidence-seed-registry";

/**
 * Regression: Japan live check said "Live scoring isn't ready" after seeding.
 * Root cause: official Japanese government host www.moj.go.jp (.go.jp is
 * Japan's government second-level domain) was not in APPROVED_GOV_PATTERNS,
 * so every Tier 1 Japan row was rejected by isEligibleAuthority and the
 * evidence gate returned zero rows. Same latent bug: Sweden
 * (migrationsverket.se) and South Korea (.go.kr).
 */
describe("official government domains in evidence gate", () => {
  it("accepts Japan moj.go.jp Tier 1 rows", () => {
    expect(
      isEligibleAuthority({
        authority_tier: 1,
        source_url: "https://www.moj.go.jp/isa/applications/status/gijinkoku.html",
      }),
    ).toBe(true);
  });

  it("accepts South Korea .go.kr Tier 1 rows", () => {
    expect(
      isEligibleAuthority({
        authority_tier: 1,
        source_url: "https://www.hikorea.go.kr/info/InfoDatail.pt",
      }),
    ).toBe(true);
  });

  it("accepts Sweden migrationsverket.se Tier 1 rows", () => {
    expect(
      isEligibleAuthority({
        authority_tier: 1,
        source_url: "https://www.migrationsverket.se/en/you-want-to-apply/work.html",
      }),
    ).toBe(true);
  });

  it("still rejects commercial Tier 1 masquerade", () => {
    expect(
      isEligibleAuthority({
        authority_tier: 1,
        source_url: "https://www.some-visa-agent.com/japan",
      }),
    ).toBe(false);
    expect(
      isEligibleAuthority({
        authority_tier: 1,
        source_url: "https://moj.go.jp.evil.example/isa",
      }),
    ).toBe(false);
  });

  it("every seeded registry row passes the authority gate", () => {
    const now = new Date();
    for (const country of SEEDABLE_COUNTRIES) {
      for (const row of country.evidence) {
        expect(
          isEligibleAuthority(row as never),
          `${country.id} ${row.source_id} ${row.source_url}`,
        ).toBe(true);
        // Expired rows must be EXCLUDED by the gate, not faked eligible.
        // (2027-01-02: KR E-7 + PT 2026 rows expired; official 2027 amounts
        // not yet verified, so exclusion is the honest state.)
        const expired =
          row.effective_until != null &&
          new Date(row.effective_until).getTime() <= now.getTime();
        expect(
          isEvidenceEligible(
            {
              ...row,
              verification_status: "VERIFIED",
              human_reviewed_at: now.toISOString(),
              human_reviewed_by: country.reviewedBy,
            } as never,
            now,
          ),
          `${country.id} ${row.source_id} eligible=${!expired}`,
        ).toBe(!expired);
      }
    }
  });
});
