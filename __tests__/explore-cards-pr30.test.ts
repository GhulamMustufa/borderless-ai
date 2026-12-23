import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { exploreSubtitle, shortBestFor } from "@/lib/explore-card";
import { REGIONS } from "@/lib/regions";
const read = (p: string) => readFileSync(p, "utf8");

describe("explore cards PR30", () => {
  it("no duplicate subtitle", () => {
    expect(exploreSubtitle("Canada", ["Canada"])).toBeNull();
    expect(exploreSubtitle("UK", ["United Kingdom"])).toBeNull();
    expect(exploreSubtitle("Southern Europe", ["Italy", "Greece", "Malta"])).toBe("Italy, Greece, Malta");
  });
  it("short best-for for every region", () => {
    for (const r of REGIONS) {
      const s = shortBestFor(r.id, r.bestFor);
      expect(s.length, r.id).toBeLessThanOrEqual(72);
      expect(s.length, r.id).toBeGreaterThan(10);
    }
  });
  it("equal cards, pinned footer, clamped copy, one-row chips", () => {
    const s = read("app/explore/page.tsx");
    expect(s).toContain("auto-rows-fr");
    expect(s).toContain("mt-auto");
    expect(s).toContain("line-clamp-2");
    expect(s).toContain("grid-cols-3");
    expect(s).toContain("whitespace-nowrap");
    expect(s).toContain("Guide →");
    expect(s).not.toContain("Canada guide →");
  });
  it("clear live and soon count", () => {
    const s = read("app/explore/page.tsx");
    expect(s).toContain("live countries");
    expect(s).toContain("coming soon");
    expect(s).not.toContain("regions (first");
    expect(s).not.toContain("all 22 regions");
  });
});
