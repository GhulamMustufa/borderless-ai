import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

describe("P1 polish", () => {
  it("country page starts easy, long text collapsed", () => {
    const s = read("components/CountryPage.tsx");
    expect(s).toContain("Check if you can apply to work in");
    expect(s).toContain("Read more about");
    expect(s).toContain("text-base leading-relaxed");
  });
  it("chat has example chips and no dead prose", () => {
    const s = read("app/chat/page.tsx");
    expect(s).toContain("Tap a question to start");
    expect(s).not.toContain("prose prose-sm");
    expect(s).toContain("chat-answer");
  });
  it("body text 16px", () => {
    expect(read("app/globals.css")).toContain("font-size: 16px");
  });
  it("e2e tests match current site", () => {
    const s = read("tests/chat.spec.ts");
    expect(s).not.toContain("Australia / New Zealand");
    expect(s).not.toContain("Strength: 88 / 100");
    expect(s).not.toContain("What-If Simulator");
  });
});
