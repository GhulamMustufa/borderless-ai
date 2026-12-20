import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

describe("Sample click confirm PR27", () => {
  it("clicking a sample on the form shows a preview first, no direct jump", () => {
    const form = read("app/form/page.tsx");
    // First click only selects the sample for preview.
    expect(form).toContain("setPendingSample(preset)");
    expect(form).toContain("pendingSample");
    // Preview explains it is a sample person and the form is untouched.
    expect(form).toContain("This is a sample person, not your answers.");
    expect(form).toContain("Your form stays as it is.");
    // Explicit confirm + cancel actions.
    expect(form).toContain("See sample result");
    expect(form).toContain("Not now");
    // Navigation/storage happen only in the confirm handler, once.
    expect(form.match(/router\.push\("\/results\?sample=1"\)/g)).toHaveLength(1);
    expect(form).toContain("confirmSample");
  });

  it("preview shows who the sample person is before opening", () => {
    const form = read("app/form/page.tsx");
    expect(form).toContain("pendingSample.title");
    expect(form).toContain("pendingSample.description");
    expect(form).toContain('aria-live="polite"');
  });
});
