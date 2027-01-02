import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");
const home = () => read("app/page.tsx");

describe("P2 home calm", () => {
  it("one loud CTA, quieter secondary actions", () => {
    const s = home();
    // Sample card button is quiet outline, not a second dark solid button
    expect(s).not.toContain("bg-slate-900 dark:bg-slate-800 py-2.5");
    expect(s).toContain("data-testid=\"sample-report-quiet\"");
    // Final section: one loud start button, chat is a quiet text link
    expect(s).toContain("data-testid=\"final-cta-primary\"");
    expect(s).toContain("data-testid=\"final-cta-quiet\"");
    expect(s).not.toContain("border-indigo-400/40 bg-indigo-950/60");
  });

  it("names all 16 live countries on home in plain words", () => {
    const s = home();
    expect(s).toContain("Live now:");
    expect(s).toContain("HOME_LIVE_DESTINATIONS.map((d) => d.name)");
    const dest = read("lib/home-destinations.ts");
    expect((dest.match(/href: "/g) ?? []).length).toBe(16);
  });

  it("pricing in 3 clear lines, no card, Pro not for sale", () => {
    const s = home();
    expect(s).toContain("Guest: 3 free checks a day. No account.");
    expect(s).toContain("Free account: 10 free checks a month + AI chat.");
    expect(s).toContain("Pro coming soon. Not for sale yet. No card needed today.");
    expect(s).not.toContain("hero-pill");
    expect(s.toLowerCase()).not.toContain("stripe");
  });

  it("shared tap target (44px) and focus ring", () => {
    const css = read("app/globals.css");
    expect(css).toContain(".tap-target");
    expect(css).toContain("min-height: 44px");
    expect(css).toContain("min-width: 44px");
    expect(css).toContain(":focus-visible");
    expect(css).toContain("outline: 3px solid");
    for (const f of ["components/Header.tsx", "components/Footer.tsx", "app/page.tsx", "app/chat/page.tsx"]) {
      expect(read(f), f).toContain("tap-target");
    }
    // No known sub-44 header buttons left
    const h = read("components/Header.tsx");
    expect(h).not.toContain("h-8 w-8");
    expect(h).not.toContain("h-10 w-10");
    expect(h).not.toContain("inline-flex h-8 items-center");
    expect(h).not.toContain("inline-flex h-10 items-center");
  });

  it("easy words: PR, blocker, IELTS explained at first use on home", () => {
    const s = home();
    expect(s).toContain("PR (permanent stay");
    expect(s).toContain("blocker (the main thing stopping you)");
    expect(s).toContain("IELTS 8.0 (English test");
  });

  it("easy words: proof of funds, accredited employer, cut-offs explained", () => {
    expect(read("lib/country-pages.ts")).toContain(
      "proof of funds (money you must show in your bank)",
    );
    expect(read("lib/country-pages.ts")).toContain(
      "accredited employer (a company approved by Immigration NZ)",
    );
    expect(read("app/terms/page.tsx")).toContain(
      "cut-offs (the lowest score or pay that can pass)",
    );
    expect(read("app/form/page.tsx")).toContain("IELTS (English test, score 0–9)");
  });

  it("QuickStart labelled rough guide", () => {
    const s = read("components/QuickStart.tsx");
    expect(s).toContain("Rough guide only");
    expect(s).toContain("not your full score");
  });

  it("chat sign-in wall clear, above sample questions", () => {
    const s = read("app/chat/page.tsx");
    const gate = s.slice(s.indexOf("chat-signin-gate"));
    const signIn = gate.indexOf("Sign in to chat");
    const button = gate.indexOf("Sign In to Start Chatting");
    const samples = gate.indexOf("Sample questions");
    expect(signIn).toBeGreaterThanOrEqual(0);
    expect(button).toBeGreaterThan(signIn);
    expect(samples).toBeGreaterThan(button);
    expect(gate).toContain("You need a free account to chat");
    expect(gate).toContain("after you sign in");
  });

  it("privacy calm line near form start + privacy top summary", () => {
    const form = read("app/form/page.tsx");
    const top = form.slice(form.indexOf("Tell us about yourself"), form.indexOf("Tell us about yourself") + 1600);
    expect(top).toContain("Your answers are saved so we can make your result");
    expect(top).toContain("Never type passport or bank numbers");
    expect(top).toContain('href="/privacy"');
    const priv = read("app/privacy/page.tsx");
    const summary = priv.slice(0, priv.indexOf("const SECTIONS"));
    expect(summary).toContain("Short version");
    expect(priv).toContain("data-testid=\"privacy-summary\"");
    expect(priv.indexOf("privacy-summary")).toBeLessThan(priv.indexOf("SECTIONS.map"));
    expect(priv).toContain("We do not sell your data");
    expect(priv).toContain("No card payments today");
  });
});
