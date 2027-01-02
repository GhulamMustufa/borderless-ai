import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "fs";
import path from "path";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  FORM_DRAFT_KEY,
  QUICK_START_HANDOFF_KEY,
  parseFormDraft,
  parseQuickStartHandoff,
  serializeFormDraft,
  serializeQuickStartHandoff,
  validateCurrentQuestion,
} from "@/lib/form-draft";
import { simulatePathway } from "@/lib/simulate-pathway";
import { compareCountries } from "@/lib/compare";
import type { RankedPathway, VisaProfile } from "@/lib/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");

let container: HTMLDivElement;
let root: Root | null = null;

async function renderForm() {
  const { default: FormPage } = await import("@/app/form/page");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => { root!.render(React.createElement(FormPage)); });
  // flush restore effect + requestAnimationFrame applyValues
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
}

function setValue(id: string, value: string) {
  const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement;
  expect(el, id).toBeTruthy();
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

async function clickButton(text: string) {
  const btn = Array.from(document.querySelectorAll("button"))
    .find((b) => b.textContent?.trim() === text);
  expect(btn, `button ${text}`).toBeTruthy();
  await act(async () => { btn!.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
  await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
}

/** Current question and its whole step section must really be on screen:
 * no ancestor (section included) may carry display:none or .hidden. */
function expectVisible(id: string, q: number, total = 11) {
  expect(document.body.textContent).toContain(`Question ${q} of ${total}`);
  const el = document.getElementById(id);
  expect(el, id).toBeTruthy();
  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    expect(node.style.display, `${id} ancestor <${node.tagName.toLowerCase()}> display`).not.toBe("none");
    expect(node.classList.contains("hidden"), `${id} ancestor hidden class`).toBe(false);
    node = node.parentElement;
  }
  const sec = el!.closest("[data-step-section]") as HTMLElement;
  expect(sec.style.display, "step section must never be display:none").not.toBe("none");
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => null })));
  // @ts-expect-error jsdom act environment flag
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(async () => {
  if (root) await act(async () => { root!.unmount(); });
  root = null;
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("Round5 guided walk Q1-Q11 rendered (goalGroup must not hide step 3)", () => {
  it("walks every question; Q8-Q10 and Q11 goal are visible, never blank", async () => {
    await renderForm();
    const walk: Array<[string, () => void]> = [
      ["nationality", () => setValue("nationality", "Pakistan")],
      ["targetRegion", () => setValue("targetRegion", "canada")],
      ["age", () => setValue("age", "31")],
      ["education", () => setValue("education", "master")],
      ["yearsExperience", () => setValue("yearsExperience", "5")],
      ["fieldOfWork", () => setValue("fieldOfWork", "Software & IT")],
      ["hasJobOffer", () => { (document.getElementById("hasJobOffer") as HTMLInputElement).click(); }],
      ["englishTest", () => setValue("englishTest", "none")],
      ["testScore", () => setValue("testScore", "")],
      ["savingsUsd", () => setValue("savingsUsd", "12000")],
      ["goalGroup", () => {
        const radio = document.querySelector<HTMLInputElement>('input[name="goal"][value="work"]')!;
        radio.click();
        expect(radio.checked).toBe(true);
      }],
    ];
    for (let i = 0; i < walk.length; i++) {
      const [id, fill] = walk[i];
      expectVisible(id, i + 1);
      await act(async () => { fill(); });
      if (i < walk.length - 1) await clickButton("Continue");
    }
    expectVisible("goalGroup", 11);
    expect(document.body.textContent).toContain("Check My Chances");
    expect(document.body.textContent).toContain("What is your main goal?");
  });

  it("draft with questionIdx past the end clamps to the last question, not blank", async () => {
    localStorage.setItem(FORM_DRAFT_KEY, serializeFormDraft({
      values: { nationality: "Pakistan", targetRegion: "canada" },
      step: 3, questionIdx: 999, guided: true,
    }));
    await renderForm();
    expectVisible("goalGroup", 11);
  });
});

describe("Round5 draft + QuickStart guards", () => {
  it("parseFormDraft clamps a huge questionIdx to a sane bound", () => {
    const raw = serializeFormDraft({ values: {}, step: 3, questionIdx: 999, guided: true });
    const d = parseFormDraft(raw);
    expect(d).toBeTruthy();
    expect(d!.questionIdx).toBeLessThanOrEqual(50);
    expect(d!.questionIdx).toBeGreaterThanOrEqual(0);
  });

  it("QuickStart years: integer decimal only, hex and fractions rejected", () => {
    expect(parseQuickStartHandoff('{"education":"master","years":6,"hasJobOffer":true}'))
      .toEqual({ education: "master", yearsExperience: "6", hasJobOffer: true });
    expect(parseQuickStartHandoff('{"education":"master","years":"6","hasJobOffer":true}'))
      .toEqual({ education: "master", yearsExperience: "6", hasJobOffer: true });
    for (const bad of ['"0x10"', '"0X6"', "6.5", '"6.5"', '"1e1"', '"-1"', "-1", "61", '" 6"', '"6 "', "true", "null"]) {
      const out = parseQuickStartHandoff(`{"education":"master","years":${bad},"hasJobOffer":true}`);
      expect(out.yearsExperience, `years=${bad}`).toBeUndefined();
    }
  });
});

describe("Round5 optional country numbers show their error", () => {
  it("every optional numeric question has a fieldError render", () => {
    const page = read("app/form/page.tsx");
    const optionalNumeric = [
      "testScore", "nlSalaryEurMonthly", "graduationYear", "nzPayNzdHourly",
      "ieSalaryEurYearly", "ieGraduationYear", "seSalarySekMonthly",
      "seContractMonths", "aeSalaryAedMonthly", "esSalaryEurYearly",
      "esContractMonths", "esGraduationYear", "esRemoteIncomeEurMonthly",
      "esRemoteMonths", "esFamilyCount", "sgSalarySgdMonthly",
      "mySalaryRmMonthly", "myRemoteIncomeUsdYearly", "myEpYears",
      "krSalaryKrwYearly", "krRelatedExpYears", "krYearsInKorea",
      "krLastYearIncomeKrw", "ptSalaryEurMonthly", "ptContractMonths",
      "ptRemoteIncomeEurMonthly", "ptFamilyCount", "jpSalaryJpyYearly",
      "jpRelatedExpYears",
    ];
    for (const id of optionalNumeric)
      expect(page, `fieldError render for ${id}`).toContain(`fieldError("${id}")`);
  });
});

describe("Round5 B1 region switch clamp (Portugal long form -> Canada 11)", () => {
  it("switching region while deep in Portugal questions lands on a visible Canada question, never blank", async () => {
    localStorage.setItem(FORM_DRAFT_KEY, serializeFormDraft({
      values: { nationality: "Pakistan", targetRegion: "portugal" },
      step: 2, questionIdx: 10, guided: true,
    }));
    await renderForm();
    // Deep in the Portugal list (step 2). Switch to Canada (11 questions):
    // index 10 is now the goal question in step 3 — it must be visible.
    await act(async () => { setValue("targetRegion", "canada"); });
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expectVisible("goalGroup", 11);
  });

  it("draft past Canada end with stale step clamps to visible last question", async () => {
    localStorage.setItem(FORM_DRAFT_KEY, serializeFormDraft({
      values: { nationality: "Pakistan", targetRegion: "canada" },
      step: 2, questionIdx: 17, guided: true,
    }));
    await renderForm();
    expectVisible("goalGroup", 11);
  });
});

describe("Round5 B2 QuickStart prefill survives refresh before any touch", () => {
  it("merged QuickStart answers are persisted to the draft on restore", async () => {
    sessionStorage.setItem(QUICK_START_HANDOFF_KEY,
      serializeQuickStartHandoff({ education: "master", years: 6, hasJobOffer: true }));
    await renderForm();
    const saved = parseFormDraft(localStorage.getItem(FORM_DRAFT_KEY));
    expect(saved?.values.education).toBe("master");
    expect(saved?.values.yearsExperience).toBe("6");
    expect(saved?.values.hasJobOffer).toBe(true);
    // Refresh before touching anything: answers must still be there.
    await act(async () => { root!.unmount(); });
    root = null;
    document.body.innerHTML = "";
    await renderForm();
    expect((document.getElementById("education") as HTMLSelectElement).value).toBe("master");
    expect((document.getElementById("yearsExperience") as HTMLInputElement).value).toBe("6");
    expect((document.getElementById("hasJobOffer") as HTMLInputElement).checked).toBe(true);
  });
});

describe("Round5 should-fix gold tests", () => {
  const strong: VisaProfile = {
    nationality: "Pakistan", targetRegion: "australia-new-zealand", age: 30,
    education: "master", yearsExperience: 8, fieldOfWork: "Software & IT",
    englishTest: "ielts", testScore: 8, savingsUsd: 50000, goal: "pr",
    hasJobOffer: true,
  };
  const pathway = (baseScore: number, status: RankedPathway["status"]): RankedPathway => ({
    pathwayId: "au-skilled-independent",
    name: "Skilled Independent Visa (Subclass 189)", country: "Australia",
    status, baseScore, maxScore: 100,
    scoreBreakdown: { eligibilityFit: baseScore, profileStrength: 80, evidenceQuality: 92, competitiveness: 80 },
    satisfiedRequirements: [], missingRequirements: [], blockingRequirements: [],
    marginalImprovements: [], reason: "", weaknesses: [], documents: [],
    next_steps: [], citations: [], estimated_timeline: "", top_improvement: "",
  });

  it("simulator: stale stored ELIGIBLE at 45 (below 65 threshold) is not kept", () => {
    const r = simulatePathway(pathway(45, "ELIGIBLE"), strong, strong);
    expect(r.baseScore).toBe(45);
    expect(r.status).not.toBe("ELIGIBLE");
    expect(r.status).toBe("CONDITIONALLY_ELIGIBLE");
  });

  it("simulator: genuine ELIGIBLE above threshold stays ELIGIBLE unchanged", () => {
    const r = simulatePathway(pathway(80, "ELIGIBLE"), strong, strong);
    expect(r.status).toBe("ELIGIBLE");
  });

  it("compare: meetsThreshold is false whenever blockerCount > 0 or fit unknown", () => {
    const cards = compareCountries({ ...strong, englishTest: "none", testScore: null, hasJobOffer: false });
    expect(cards.some((c) => c.blockerCount > 0)).toBe(true);
    for (const c of cards) {
      if (c.blockerCount > 0 || c.basicFit == null)
        expect(c.meetsThreshold, `${c.country} blockers=${c.blockerCount} fit=${c.basicFit}`).toBe(false);
    }
  });

  it("privacy wording names the compare analytics action and QuickStart draft", () => {
    const p = read("app/privacy/page.tsx").toLowerCase();
    expect(p).toContain("countries compared");
    expect(p).toContain("quick start");
    expect(p).toMatch(/quick start[^.]*draft|draft[^.]*quick start/);
  });

  it("integer age, family counts and draft step", () => {
    expect(validateCurrentQuestion("age", { age: "31.5" })).not.toBeNull();
    expect(validateCurrentQuestion("age", { age: "31" })).toBeNull();
    expect(validateCurrentQuestion("ptFamilyCount", { ptFamilyCount: "1.5" })).not.toBeNull();
    expect(validateCurrentQuestion("ptFamilyCount", { ptFamilyCount: "2" })).toBeNull();
    expect(validateCurrentQuestion("esFamilyCount", { esFamilyCount: "0.5" })).not.toBeNull();
    const d = parseFormDraft(serializeFormDraft({ values: {}, step: 2.5, questionIdx: 0, guided: true }));
    expect(Number.isInteger(d!.step)).toBe(true);
    expect(d!.step).toBeGreaterThanOrEqual(1);
    expect(d!.step).toBeLessThanOrEqual(3);
    expect(parseFormDraft(serializeFormDraft({ values: {}, step: 99, questionIdx: 0, guided: true }))!.step).toBe(3);
    expect(parseFormDraft(serializeFormDraft({ values: {}, step: 0, questionIdx: 0, guided: true }))!.step).toBe(1);
  });
});
