import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
const s = readFileSync("app/form/page.tsx", "utf8");
describe("PR35 form buttons visible", () => {
  it("sticky bottom action bar with safe area", () => {
    expect(s).toContain("sticky bottom-0");
    expect(s).toContain("env(safe-area-inset-bottom)");
    expect(s).toContain("data-testid=\"form-actions\"");
  });
  it("compact guided header, small top row", () => {
    expect(s).toContain("data-testid=\"form-top-row\"");
    expect(s).not.toContain("py-10 sm:px-6 sm:py-14");
  });
  it("preserved logic", () => {
    expect(s).toContain("See sample result");
    expect(s).toContain("ChecksRemaining");
    expect(s).toContain("validateStep2");
    expect(s).toContain("Show all questions");
  });
});
