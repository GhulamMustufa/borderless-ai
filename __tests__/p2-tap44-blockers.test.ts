import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

type Control = { tag: string; raw: string; classes: string; after: string };

/**
 * Every static tap control (button / link / summary) in a page file.
 * Scans opening tags while ignoring ">" inside {…} expressions
 * (e.g. onClick={() => …}), so no control can hide from the check.
 */
function controls(file: string): Control[] {
  const src = read(file);
  const out: Control[] = [];
  const re = /<(button|a|Link|summary)\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    let i = m.index + m[0].length;
    let depth = 0;
    let quote: string | null = null;
    for (; i < src.length; i++) {
      const ch = src[i];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
      } else if (ch === ">" && depth === 0) {
        break;
      }
    }
    const raw = src.slice(m.index, i + 1);
    const cls =
      raw.match(/className="([^"]*)"/)?.[1] ??
      raw.match(/className=\{`([^`]*)`\}/)?.[1] ??
      "";
    out.push({ tag: m[1], raw, classes: cls, after: src.slice(i + 1, i + 240) });
  }
  return out;
}

/** 44px tall (and wide enough): shared tap-target, or an explicit 44px+ height. */
function isTap44(c: Control): boolean {
  const cls = ` ${c.classes} `;
  if (cls.includes(" tap-target ")) return true;
  // min-h-11 / h-11 = 44px, h-12 = 48px, arbitrary min-h-[44px]+
  if (/\b(?:min-)?h-(?:11|12|14|16)\b/.test(cls)) return true;
  const arb = cls.match(/\bmin-h-\[(\d+)px\]/);
  return arb !== null && Number(arb[1]) >= 44;
}

function expectTap44(file: string, label: string, match: (c: Control) => boolean) {
  const found = controls(file).filter(match);
  expect(found.length, `${file}: control "${label}" not found`).toBeGreaterThan(0);
  for (const c of found) {
    expect(
      isTap44(c),
      `${file}: "${label}" is under 44px (classes: ${c.classes || "none"})`,
    ).toBe(true);
  }
}

describe("P2 tap-44 blockers (Reviewer B1/B2, QA Terms)", () => {
  it("chat: mobile past-chats toggle is 44px", () => {
    expectTap44("app/chat/page.tsx", "Open Past Chats", (c) =>
      c.raw.includes('title="Open Past Chats"'),
    );
  });

  it("chat: top-bar + New Chat is 44px", () => {
    expectTap44("app/chat/page.tsx", "+ New Chat", (c) =>
      c.after.includes("+ New Chat"),
    );
  });

  it("chat: error Dismiss is 44px", () => {
    expectTap44("app/chat/page.tsx", "Dismiss", (c) =>
      /^\s*Dismiss\s*</.test(c.after),
    );
  });

  it("home: View all past checks is 44px", () => {
    expectTap44("app/page.tsx", "View all past checks", (c) =>
      c.after.includes("View all past checks"),
    );
  });

  it("home: FAQ chevron row spans full width (chevron at right edge)", () => {
    const home = read("app/page.tsx");
    const faq = home.slice(home.indexOf('name="home-faq"'));
    const summary = faq.slice(0, faq.indexOf("</summary>"));
    // The row holding question + chevron must be w-full, else the
    // justify-between span shrinks to the text and the chevron hugs it.
    expect(summary).toMatch(/<span className="[^"]*\bw-full\b[^"]*\bjustify-between\b/);
    expect(summary).toContain("⌄");
  });

  it("terms: email and Privacy links are 44px", () => {
    expectTap44("app/terms/page.tsx", "email link", (c) =>
      c.raw.includes("mailto:"),
    );
    expectTap44("app/terms/page.tsx", "Privacy link", (c) =>
      c.raw.includes('href="/privacy"'),
    );
  });

  it.each(["app/chat/page.tsx", "app/page.tsx", "app/terms/page.tsx"])(
    "%s: no static button/link/summary under 44px",
    (file) => {
      const small = controls(file).filter((c) => !isTap44(c));
      expect(
        small.map((c) => `<${c.tag} className="${c.classes}"> ${c.after.trim().slice(0, 40)}`),
        `${file} has sub-44px tap controls`,
      ).toEqual([]);
    },
  );
});
