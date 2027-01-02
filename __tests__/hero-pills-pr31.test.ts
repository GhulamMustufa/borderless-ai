import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const read = (p: string) => readFileSync(p, "utf8");

// P2: pills replaced by 3 clear pricing lines (same limits).
describe("hero pricing lines P2", () => {
  it("3 clear lines, same limits", () => {
    const s = read("app/page.tsx");
    expect(s).toContain("Guest: 3 free checks a day. No account.");
    expect(s).toContain("Free account: 10 free checks a month + AI chat.");
    expect(s).toContain("Pro coming soon. Not for sale yet. No card needed today.");
    expect(s).not.toContain("hero-pill");
  });
  it("one loud final CTA", () => {
    const s = read("app/page.tsx");
    expect(s).toContain('data-testid="final-cta-primary"');
    expect(s).toContain("h-12 items-center justify-center");
  });
});
