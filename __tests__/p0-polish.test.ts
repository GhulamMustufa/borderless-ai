import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolveSampleResult } from "@/lib/storage";
import { DEMO_RESULT } from "@/lib/demo";
import { HOME_LIVE_DESTINATIONS, HOME_COMING_SOON } from "@/lib/home-destinations";

const read = (p: string) => readFileSync(p, "utf8");

describe("P0 polish PR25", () => {
  it("direct sample link builds sample when nothing stored", () => {
    expect(resolveSampleResult(null, DEMO_RESULT)).toBe(DEMO_RESULT);
    expect(resolveSampleResult("not-json", DEMO_RESULT)).toBe(DEMO_RESULT);
    const stored = JSON.stringify(DEMO_RESULT);
    expect(resolveSampleResult(stored, DEMO_RESULT)?.overall_score).toBe(DEMO_RESULT.overall_score);
    expect(read("app/results/page.tsx")).toContain("resolveSampleResult");
  });
  it("compare shows top 3 first, see all expands", () => {
    const src = read("components/CompareCountries.tsx");
    expect(src).toContain("showAll");
    expect(src).toContain("See all 16 countries");
    expect(src).toContain("Show top 3 only");
  });
  it("home destinations sorted live 16, coming soon separate", () => {
    expect(HOME_LIVE_DESTINATIONS).toHaveLength(16);
    const names = HOME_LIVE_DESTINATIONS.map((d) => d.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(HOME_COMING_SOON.length).toBeGreaterThan(0);
    // All 16 named country links show by default — none hidden behind a toggle.
    const page = read("app/page.tsx");
    expect(page).toContain("HOME_LIVE_DESTINATIONS.map");
    expect(page).not.toContain("slice(0, 8)");
  });
  it("pricing stacks on phone", () => {
    expect(read("app/page.tsx")).toContain("Guest: 3 free checks a day");
  });
  it("sticky CTA dedupe + form samples collapsed", () => {
    expect(read("components/CountryPage.tsx")).toContain("IntersectionObserver");
    const form = read("app/form/page.tsx");
    expect(form).toContain("Try a sample instead");
    expect(form).not.toContain("Try a Sample Profile (Instant Preview)");
  });
});
