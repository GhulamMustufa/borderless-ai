import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { HOME_LIVE_DESTINATIONS } from "@/lib/home-destinations";

const read = (p: string) => readFileSync(p, "utf8");

const EXPECTED_16 = [
  "Australia",
  "Canada",
  "Germany",
  "Ireland",
  "Japan",
  "Malaysia",
  "Netherlands",
  "New Zealand",
  "Portugal",
  "Singapore",
  "South Korea",
  "Spain",
  "Sweden",
  "UAE",
  "United Kingdom",
  "United States",
];

describe("trust facts: 16 countries, Pro coming soon", () => {
  it("home destinations are exactly the 16 live countries, each with a link", () => {
    expect(HOME_LIVE_DESTINATIONS.map((d) => d.name)).toEqual(EXPECTED_16);
    for (const d of HOME_LIVE_DESTINATIONS) {
      expect(d.href).toMatch(/^\//);
      expect(d.label).toContain(d.name === "UAE" ? "UAE" : d.name);
    }
  });

  it("homepage shows all 16 country links by default (none hidden behind See all)", () => {
    const page = read("app/page.tsx");
    expect(page).toContain("HOME_LIVE_DESTINATIONS.map");
    expect(page).not.toContain("slice(0, 8)");
    expect(page).not.toContain("showAllCountries");
  });

  it("README and docs do not claim 14 regions or the old 5-region coverage", () => {
    for (const file of ["README.md", "docs/FRONTEND.md", "docs/ARCHITECTURE.md", "docs/PRODUCT.md", "docs/API.md", "docs/PRODUCTION-READINESS.md"]) {
      const text = read(file);
      expect(text, file).not.toMatch(/14 (world )?regions/);
      expect(text, file).not.toContain("5 regions (10 countries)");
      expect(text, file).not.toContain("5 certified regions (10 countries)");
    }
  });

  it("README and docs say Pro coming soon, no payment today — no live $9/Stripe claim", () => {
    for (const file of ["README.md", "docs/FRONTEND.md", "docs/ARCHITECTURE.md", "docs/PRODUCT.md", "docs/API.md", "docs/PRODUCTION-READINESS.md"]) {
      const text = read(file);
      expect(text, file).not.toContain("$9");
      expect(text.toLowerCase(), file).toContain("pro coming soon");
      expect(text.toLowerCase(), file).toContain("no payment today");
    }
  });

  it("backend Stripe code is kept (only the live claim is removed)", () => {
    expect(existsSync("lib/stripe.ts")).toBe(true);
    expect(existsSync("app/api/create-checkout/route.ts")).toBe(true);
    expect(existsSync("app/api/webhooks/stripe/route.ts")).toBe(true);
  });
});
