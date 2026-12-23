import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const read = (p: string) => readFileSync(p, "utf8");

describe("hero pills PR31", () => {
  it("short one-line labels", () => {
    const s = read("app/page.tsx");
    expect(s).toContain("Guest 3/day");
    expect(s).toContain("Free 10/month + AI chat");
    expect(s).toContain("Pro soon");
    expect(s).not.toContain("Guest 3 checks/day");
    expect(s).not.toContain("Free 10 checks/month + AI<");
    expect(s).not.toContain("Pro coming soon</span>");
  });
  it("equal height, centered, no wrap", () => {
    const s = read("app/page.tsx");
    expect(s).toContain("hero-pill");
    expect(s).toContain("h-10");
    expect(s).toContain("items-center justify-center");
    expect(s).toContain("whitespace-nowrap");
    expect(s).toContain("text-center");
  });
  it("responsive grid, hero buttons same height", () => {
    const s = read("app/page.tsx");
    expect(s).toContain("flex flex-wrap");
    expect(s.match(/h-12 items-center justify-center/g)?.length).toBeGreaterThanOrEqual(2);
  });
});
