"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Education, EnglishTest, Goal, TargetRegion } from "@/lib/types";
import { RESULT_STORAGE_KEY, SAMPLE_RESULT_STORAGE_KEY } from "@/lib/storage";
import { pushRecentSubmission } from "@/lib/submissions";
import { DEMO_PRESETS, type DemoPreset } from "@/lib/demo";
import { CERTIFIED_TARGET_REGIONS, EXPLORE_TO_FORM_REGION_MAP } from "@/lib/regions";
import { trackEvent } from "@/lib/analytics";
import { submissionKey } from "@/lib/idempotency";
import { ChecksRemaining, getOrCreateDeviceId } from "@/components/ChecksRemaining";
import { PREFILL_PROFILE_KEY } from "@/lib/better-countries";
import {
  FORM_DRAFT_KEY, NO_DONT_KNOW_FIELDS, QUICK_START_HANDOFF_KEY, parseFormDraft, parseQuickStartHandoff,
  serializeFormDraft, validateCurrentQuestion, type FormValues,
} from "@/lib/form-draft";

const REGIONS: { id: string; value: TargetRegion; label: string }[] = [
  { id: "canada", value: "canada", label: "Canada" },
  { id: "uk", value: "uk", label: "UK" },
  { id: "australia", value: "australia-new-zealand", label: "Australia" },
  { id: "new-zealand", value: "new-zealand", label: "New Zealand" },
  { id: "ireland", value: "ireland", label: "Ireland" },
  { id: "sweden", value: "sweden", label: "Sweden" },
  { id: "uae", value: "uae", label: "UAE (No PR)" },
  { id: "spain", value: "spain", label: "Spain" },
  { id: "japan", value: "japan", label: "Japan" },
  { id: "singapore", value: "singapore", label: "Singapore" },
  { id: "malaysia", value: "malaysia", label: "Malaysia (No automatic PR)" },
  { id: "south-korea", value: "south-korea", label: "South Korea" },
  { id: "portugal", value: "portugal", label: "Portugal" },
  { id: "germany-nordics", value: "germany-nordics", label: "Germany (EU Blue Card only)" },
  { id: "netherlands", value: "netherlands", label: "Netherlands" },
  { id: "southern-europe", value: "southern-europe", label: "Southern Europe" },
  { id: "middle-east", value: "middle-east", label: "Middle East" },
  { id: "usa", value: "usa", label: "USA" },
  { id: "easy-entry", value: "easy-entry", label: "Easy Entry Countries" },
  { id: "latam", value: "latam", label: "Latin America" },
  { id: "eastern-europe", value: "eastern-europe", label: "Eastern Europe & Caucasus" },
  { id: "greater-china", value: "greater-china", label: "Greater China" },
  { id: "africa", value: "africa", label: "Africa" },
];

const REGION_QUERY_MAP = EXPLORE_TO_FORM_REGION_MAP;

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria", "Bangladesh", 
  "Belgium", "Brazil", "Canada", "China", "Colombia", "Denmark", "Egypt", "Ethiopia",
  "France", "Germany", "Ghana", "Greece", "India", "Indonesia", "Iran", "Iraq", "Ireland",
  "Italy", "Japan", "Kenya", "Malaysia", "Mexico", "Morocco", "Myanmar", "Nepal", 
  "Netherlands", "New Zealand", "Nigeria", "Pakistan", "Peru", "Philippines", "Poland", 
  "Portugal", "Russia", "Saudi Arabia", "Singapore", "South Africa", "South Korea", 
  "Spain", "Sri Lanka", "Sweden", "Switzerland", "Taiwan", "Tanzania", "Thailand", 
  "Turkey", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", 
  "United States", "Venezuela", "Vietnam", "Zimbabwe", "Other"
];

const FIELD_OF_WORK_OPTIONS = [
  "Software & IT",
  "Healthcare & Medical",
  "Engineering & Architecture",
  "Finance & Accounting",
  "Education & Teaching",
  "Construction & Trades",
  "Business & Management",
  "Sales & Marketing",
  "Sciences & Research",
  "Arts, Design & Media",
  "Hospitality & Tourism",
  "Legal & Compliance",
  "Operations & Logistics",
  "Other"
];

const STEPS = [
  { id: 1, title: "You & where you want to go", short: "Basics" },
  { id: 2, title: "Education & work", short: "Experience" },
  { id: 3, title: "English, savings & goal", short: "Final Step" },
] as const;

const inputClass =
  "mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none transition placeholder:text-slate-500 dark:placeholder:text-slate-500 focus:border-accent focus:ring-4 focus:ring-[var(--ring)]";

export default function FormPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRegionLabel, setSelectedRegionLabel] = useState<string | null>(null);
  const [comingSoonRegionLabel, setComingSoonRegionLabel] = useState<string | null>(null);
  const [targetRegionValue, setTargetRegionValue] = useState<TargetRegion | "">("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [ieSalaryRaw, setIeSalaryRaw] = useState("");
  const [pendingSample, setPendingSample] = useState<DemoPreset | null>(null);
  const [guided, setGuided] = useState(true);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [questionTotal, setQuestionTotal] = useState(11);
  const [currentQuestionId, setCurrentQuestionId] = useState("nationality");
  const submitByButtonRef = useRef(false);
  // Draft values waiting for country fields to mount (region render), and a
  // guard so restore never overwrites the saved draft with empty defaults.
  const pendingValuesRef = useRef<FormValues | null>(null);
  const draftReadyRef = useRef(false);

  // Sample click = preview first. Only the confirm tap opens the sample
  // result, so nobody loses their place in the form by accident.
  function confirmSample() {
    if (!pendingSample) return;
    trackEvent("sample_viewed");
    sessionStorage.setItem(SAMPLE_RESULT_STORAGE_KEY, JSON.stringify(pendingSample.result));
    router.push("/results?sample=1");
  }

  const progressPct = guided ? ((questionIdx + 1) / Math.max(questionTotal,1)) * 100 : (step / STEPS.length) * 100;

  function collectValues(form: HTMLFormElement): FormValues {
    const values: FormValues = {};
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input[name], select[name]").forEach((el) => {
      if (el instanceof HTMLInputElement && el.type === "radio") {
        if (el.checked) values[el.name] = el.value;
      } else if (el instanceof HTMLInputElement && el.type === "checkbox") {
        values[el.name] = el.checked;
      } else {
        values[el.name] = el.value;
      }
    });
    return values;
  }

  function applyValues(values: FormValues) {
    for (const [name, value] of Object.entries(values)) {
      if (name === "goal") {
        const radio = document.querySelector<HTMLInputElement>(
          `input[name="goal"][value="${String(value)}"]`,
        );
        if (radio) radio.checked = true;
        continue;
      }
      const el = document.getElementById(name) as HTMLInputElement | HTMLSelectElement | null;
      if (!el) continue; // country field not mounted yet; pending ref retries
      if (el instanceof HTMLInputElement && el.type === "checkbox") {
        el.checked = value === true;
      } else if (typeof value === "string") {
        el.value = value;
      }
    }
    if (typeof values.ieSalaryEurYearly === "string") setIeSalaryRaw(values.ieSalaryEurYearly);
  }

  function persistDraft(overrides?: { step?: number; questionIdx?: number; guided?: boolean }) {
    if (!draftReadyRef.current) return;
    const form = document.getElementById("visa-form") as HTMLFormElement | null;
    if (!form) return;
    try {
      localStorage.setItem(FORM_DRAFT_KEY, serializeFormDraft({
        values: collectValues(form),
        step: overrides?.step ?? step,
        questionIdx: overrides?.questionIdx ?? questionIdx,
        guided: overrides?.guided ?? guided,
      }));
    } catch { /* draft is a helper; private mode may block storage */ }
  }

  function saveDraft(e: React.ChangeEvent<HTMLFormElement>) {
    pendingValuesRef.current = null; // user is editing now; stop re-applying
    const name = (e.target as HTMLElement & { name?: string }).name;
    if (name && fieldErrors[name]) setFieldErrors({});
    persistDraft();
  }

  // Restore draft after refresh; URL region + QuickStart + better-country
  // prefill win over the draft for the fields they carry.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let draft = null as ReturnType<typeof parseFormDraft>;
    try {
      const rawDraft = localStorage.getItem(FORM_DRAFT_KEY);
      draft = parseFormDraft(rawDraft);
      if (rawDraft && !draft) localStorage.removeItem(FORM_DRAFT_KEY); // expired/old draft: clear it
    } catch { draft = null; }
    // QuickStart answers come from session storage, never the URL.
    let quick: FormValues = {};
    try {
      quick = parseQuickStartHandoff(sessionStorage.getItem(QUICK_START_HANDOFF_KEY));
      sessionStorage.removeItem(QUICK_START_HANDOFF_KEY);
    } catch { quick = {}; }
    const merged: FormValues = { ...(draft?.values ?? {}), ...quick };
    const rawRegion = params.get("region");
    const mapped = rawRegion ? REGION_QUERY_MAP[rawRegion] : undefined;
    if (mapped && !CERTIFIED_TARGET_REGIONS.has(mapped.targetRegion)) {
      setComingSoonRegionLabel(mapped.label);
    } else if (mapped) {
      setSelectedRegionLabel(mapped.label);
      merged.targetRegion = mapped.targetRegion;
      try {
        const raw = sessionStorage.getItem(PREFILL_PROFILE_KEY);
        if (raw) {
          const prof = JSON.parse(raw) as Record<string, unknown>;
          sessionStorage.removeItem(PREFILL_PROFILE_KEY);
          for (const id of ["nationality", "age", "education", "yearsExperience", "fieldOfWork", "englishTest", "testScore", "savingsUsd", "goal"]) {
            if (prof[id] != null) merged[id] = String(prof[id]);
          }
          if (typeof prof.hasJobOffer === "boolean") merged.hasJobOffer = prof.hasJobOffer;
        }
      } catch { /* prefill is a helper only */ }
    }
    if (draft) {
      setGuided(draft.guided);
      setStep(draft.step);
      setQuestionIdx(draft.questionIdx);
    }
    if (typeof merged.targetRegion === "string" && merged.targetRegion) {
      setTargetRegionValue(merged.targetRegion as TargetRegion);
      if (!mapped) {
        const found = REGIONS.find((r) => r.value === merged.targetRegion);
        if (found) setSelectedRegionLabel(found.label);
      }
    }
    // Persist the merged answers now: QuickStart/prefill hand-offs are
    // removed from session storage above, so without this a refresh
    // before the first touch would lose them.
    if (Object.keys(merged).length) {
      try {
        localStorage.setItem(FORM_DRAFT_KEY, serializeFormDraft({
          values: merged,
          step: draft?.step ?? 1,
          questionIdx: draft?.questionIdx ?? 0,
          guided: draft?.guided ?? true,
        }));
      } catch { /* draft is a helper; private mode may block storage */ }
    }
    pendingValuesRef.current = merged;
    draftReadyRef.current = true;
    requestAnimationFrame(() => applyValues(merged));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Country fields mount after the region renders: re-apply pending values
  // (until the user edits, which clears the pending ref in saveDraft).
  useEffect(() => {
    if (pendingValuesRef.current) applyValues(pendingValuesRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetRegionValue]);

  // Guided mode: show one question wrapper at a time in the active section.
  useEffect(() => {
    const form = document.getElementById("visa-form");
    if (!form) return;
    const sections = Array.from(form.querySelectorAll<HTMLElement>("[data-step-section]"));
    const allIds: string[] = [];
    sections.forEach((sec) => {
      sec.querySelectorAll<HTMLElement>("input[id],select[id],fieldset[id]").forEach((el) => { if (!allIds.includes(el.id)) allIds.push(el.id); });
    });
    setQuestionTotal(Math.max(allIds.length, 1));
    // Clamp + step-sync: a restored index past the end (long Portugal
    // form -> 11-question Canada), or an index whose question now lives
    // in another step after a region switch, must land on a visible
    // question in its own step — never a blank screen.
    if (guided && allIds.length) {
      const idx = Math.min(questionIdx, allIds.length - 1);
      const curId = allIds[idx];
      const curSec = document.getElementById(curId)?.closest("[data-step-section]") as HTMLElement | null;
      const curStep = curSec ? Number(curSec.dataset.stepSection) : step;
      if (idx !== questionIdx || curStep !== step) {
        setQuestionIdx(idx);
        setStep(curStep);
        setCurrentQuestionId(curId);
        return;
      }
    }
    if (allIds[questionIdx]) setCurrentQuestionId(allIds[questionIdx]);
    sections.forEach((sec) => {
      const active = Number(sec.dataset.stepSection) === step;
      // The section itself is shown/hidden by its step class only.
      // Never put display:none on it here: a question whose wrapper IS
      // the section (goalGroup fieldset) would blank the whole step.
      sec.style.display = "";
      sec.querySelectorAll<HTMLElement>("input[id],select[id],fieldset[id]").forEach((el) => {
        const parent = el.parentElement as HTMLElement | null;
        const wrap = !parent || parent === sec || parent.hasAttribute("data-step-section") ? el : parent;
        const idx = allIds.indexOf(el.id);
        const show = !guided || idx === questionIdx;
        wrap.style.display = active && show ? "" : "none";
        // Show country container ancestors of the current question,
        // stopping before the section (never hide/show it from here).
        let ancestor = wrap.parentElement;
        while (ancestor && ancestor !== sec) { if (active && show) ancestor.style.display = ""; ancestor = ancestor.parentElement; }
      });
    });
  }, [guided, questionIdx, step, targetRegionValue]);

  type FieldError = { field: string; message: string };

  function validateStep1(form: HTMLFormElement): FieldError | null {
    const fd = new FormData(form);
    if (!String(fd.get("nationality") ?? "").trim())
      return { field: "nationality", message: "Please choose your nationality." };
    const target = String(fd.get("targetRegion") ?? "") as TargetRegion;
    if (!target) return { field: "targetRegion", message: "Please pick where you want to move." };
    if (!CERTIFIED_TARGET_REGIONS.has(target))
      return { field: "targetRegion", message: "Live scoring for that region is coming soon. Please pick Canada, the UK, the USA, Germany, the Netherlands, Australia, New Zealand, Ireland, Sweden, UAE, Spain, Japan, Singapore, Malaysia, South Korea, or Portugal." };
    const ageRaw = String(fd.get("age") ?? "").trim();
    const age = Number(ageRaw);
    if (!ageRaw || !Number.isInteger(age) || age < 18 || age > 80)
      return { field: "age", message: "Age must be between 18 and 80." };
    return null;
  }

  function validateStep2(form: HTMLFormElement): FieldError | null {
    const fd = new FormData(form);
    if (!fd.get("education")) return { field: "education", message: "Please choose your education level." };
    const yRaw = String(fd.get("yearsExperience") ?? "").trim();
    const y = Number(yRaw);
    if (!yRaw || !Number.isFinite(y) || y < 0 || y > 60)
      return { field: "yearsExperience", message: "Please enter work experience between 0 and 60 years." };
    if (!String(fd.get("fieldOfWork") ?? "").trim())
      return { field: "fieldOfWork", message: "Please choose your kind of work." };
    if (String(fd.get("targetRegion") ?? "") === "new-zealand") {
      const payRaw = String(fd.get("nzPayNzdHourly") ?? "").trim();
      if (payRaw) {
        const pay = Number(payRaw);
        if (!Number.isFinite(pay) || pay < 0)
          return { field: "nzPayNzdHourly", message: "Please enter the offered pay in NZD per hour (or leave it blank if you have no offer yet)." };
      }
    }
    if (String(fd.get("targetRegion") ?? "") === "ireland") {
      const salaryRaw = String(fd.get("ieSalaryEurYearly") ?? "").trim();
      if (salaryRaw) {
        const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "ieSalaryEurYearly", message: "Please enter the offered salary in euros per year, before tax, without bonuses (or leave it blank if you have no offer yet)." };
      }
      const gradRaw = String(fd.get("ieGraduationYear") ?? "").trim();
      if (gradRaw) {
        const grad = Number(gradRaw);
        if (!Number.isInteger(grad) || grad < 1950 || grad > new Date().getFullYear())
          return { field: "ieGraduationYear", message: "Please enter the year you finished your highest degree, for example 2024." };
      }
    }
    if (String(fd.get("targetRegion") ?? "") === "sweden") {
      const salaryRaw = String(fd.get("seSalarySekMonthly") ?? "").trim();
      if (salaryRaw) {
        const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "seSalarySekMonthly", message: "Please enter the offered salary in SEK per month (or leave it blank if you have no offer yet)." };
      }
    }
    if (String(fd.get("targetRegion") ?? "") === "uae") {
      const salaryRaw = String(fd.get("aeSalaryAedMonthly") ?? "").trim();
      if (salaryRaw) { const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "aeSalaryAedMonthly", message: "Please enter the offered salary in AED per month (or leave blank if no offer yet)." }; }
    }
    if (String(fd.get("targetRegion") ?? "") === "spain") {
      const salaryRaw = String(fd.get("esSalaryEurYearly") ?? "").trim();
      if (salaryRaw) { const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "esSalaryEurYearly", message: "Please enter the offered salary in euros per year (or leave blank if no offer yet)." };
        if (salary > 0 && salary < 10000)
          return { field: "esSalaryEurYearly", message: "This looks like a monthly salary. Spain Blue Card checks yearly gross — example 45000." }; }
      const incRaw = String(fd.get("esRemoteIncomeEurMonthly") ?? "").trim();
      if (incRaw) { const inc = Number(incRaw);
        if (!Number.isFinite(inc) || inc < 0)
          return { field: "esRemoteIncomeEurMonthly", message: "Please enter remote income in euros per month (or leave blank)." }; }
    }
    if (String(fd.get("targetRegion") ?? "") === "singapore") {
      const salaryRaw = String(fd.get("sgSalarySgdMonthly") ?? "").trim();
      if (salaryRaw) { const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "sgSalarySgdMonthly", message: "Please enter the offered salary in S$ per month (or leave blank if no offer yet)." };
        if (salary > 0 && salary < 1000)
          return { field: "sgSalarySgdMonthly", message: "This looks too low for monthly S$. Singapore checks fixed salary per month \u2014 example 8000." }; }
    }
    if (String(fd.get("targetRegion") ?? "") === "malaysia") {
      const salaryRaw = String(fd.get("mySalaryRmMonthly") ?? "").trim();
      if (salaryRaw) { const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "mySalaryRmMonthly", message: "Please enter basic salary in RM per month (or leave blank if no Malaysian offer)." };
        if (salary > 0 && salary < 1000)
          return { field: "mySalaryRmMonthly", message: "This looks too low for monthly RM. Malaysia checks basic salary per month \u2014 example 8000." }; }
      const incRaw = String(fd.get("myRemoteIncomeUsdYearly") ?? "").trim();
      if (incRaw) { const inc = Number(incRaw);
        if (!Number.isFinite(inc) || inc < 0)
          return { field: "myRemoteIncomeUsdYearly", message: "Please enter remote income in USD per year (or leave blank)." };
        if (inc > 0 && inc < 5000)
          return { field: "myRemoteIncomeUsdYearly", message: "This looks like monthly income. DE Rantau checks USD per year \u2014 example 40000." }; }
    }
    if (String(fd.get("targetRegion") ?? "") === "south-korea") {
      const salaryRaw = String(fd.get("krSalaryKrwYearly") ?? "").trim();
      if (salaryRaw) { const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "krSalaryKrwYearly", message: "Please enter yearly pay in Korean won (KRW) per year (or leave blank if no Korea offer)." };
        if (salary > 0 && salary < 1000000)
          return { field: "krSalaryKrwYearly", message: "This looks like monthly pay. South Korea E-7 checks yearly won — example 35000000." }; }
      const incRaw = String(fd.get("krLastYearIncomeKrw") ?? "").trim();
      if (incRaw) { const inc = Number(incRaw);
        if (!Number.isFinite(inc) || inc < 0)
          return { field: "krLastYearIncomeKrw", message: "Please enter last-year Korea income in KRW per year (or leave blank)." }; }
    }
    if (String(fd.get("targetRegion") ?? "") === "portugal") {
      const salaryRaw = String(fd.get("ptSalaryEurMonthly") ?? "").trim();
      if (salaryRaw) { const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "ptSalaryEurMonthly", message: "Please enter the offered salary in euros per month (or leave blank if no Portugal offer)." };
        if (salary > 20000)
          return { field: "ptSalaryEurMonthly", message: "This looks like a yearly salary. Portugal checks euros per month — example 2500." }; }
      const incRaw = String(fd.get("ptRemoteIncomeEurMonthly") ?? "").trim();
      if (incRaw) { const inc = Number(incRaw);
        if (!Number.isFinite(inc) || inc < 0)
          return { field: "ptRemoteIncomeEurMonthly", message: "Please enter remote income in euros per month (or leave blank)." }; }
    }
    if (String(fd.get("targetRegion") ?? "") === "japan") {
      const salaryRaw = String(fd.get("jpSalaryJpyYearly") ?? "").trim();
      if (salaryRaw) { const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "jpSalaryJpyYearly", message: "Please enter the offered salary in yen per year (or leave blank if no offer yet)." };
        if (salary > 0 && salary < 1000000)
          return { field: "jpSalaryJpyYearly", message: "This looks like a monthly salary. Japan HSP checks yearly yen — example 6000000." }; }
    }
    if (String(fd.get("targetRegion") ?? "") === "netherlands") {
      const salaryRaw = String(fd.get("nlSalaryEurMonthly") ?? "").trim();
      if (salaryRaw) {
        const salary = Number(salaryRaw);
        if (!Number.isFinite(salary) || salary < 0)
          return { field: "nlSalaryEurMonthly", message: "Please enter the offered salary in euros per month, without holiday allowance (or leave it blank if you have no offer yet)." };
      }
      const gradRaw = String(fd.get("graduationYear") ?? "").trim();
      if (gradRaw) {
        const grad = Number(gradRaw);
        if (!Number.isInteger(grad) || grad < 1950 || grad > new Date().getFullYear())
          return { field: "graduationYear", message: "Please enter the year you finished your highest degree, for example 2024." };
      }
    }
    return null;
  }

  function validateStep3(form: HTMLFormElement): FieldError | null {
    const fd = new FormData(form);
    if (!fd.get("englishTest")) return { field: "englishTest", message: "Please pick an English test option." };
    const sRaw = String(fd.get("savingsUsd") ?? "").trim();
    const s = Number(sRaw);
    // Empty must not silently become $0; typing 0 is fine.
    if (!sRaw || !Number.isFinite(s) || s < 0)
      return { field: "savingsUsd", message: "Please enter your savings in USD (0 or more)." };
    if (!fd.get("goal")) return { field: "goal", message: "Please choose your main goal." };
    const test = String(fd.get("englishTest"));
    const scoreRaw = String(fd.get("testScore") ?? "").trim();
    if (scoreRaw && test === "ielts") {
      const sc = Number(scoreRaw);
      if (!Number.isFinite(sc) || sc < 0 || sc > 9)
        return { field: "testScore", message: "Please enter an IELTS score between 0 and 9." };
    }
    if (scoreRaw && test === "toefl") {
      const sc = Number(scoreRaw);
      if (!Number.isFinite(sc) || sc < 0 || sc > 120)
        return { field: "testScore", message: "Please enter a TOEFL score between 0 and 120." };
    }
    return null;
  }

  function showFieldError(e: FieldError) {
    // One easy error, under the question. The banner is for submit/server
    // problems only, so the same words never show twice.
    setError(null);
    setFieldErrors({ [e.field]: e.message });
  }

  function fieldError(field: string) {
    return fieldErrors[field] ? (
      <p className="mt-1.5 text-sm text-red-600 dark:text-red-400" role="alert">
        {fieldErrors[field]}
      </p>
    ) : null;
  }

  function questionIds() {
    const form = document.getElementById("visa-form");
    if (!form) return [] as string[];
    const ids: string[] = [];
    form.querySelectorAll<HTMLElement>("[data-step-section] input[id],[data-step-section] select[id],[data-step-section] fieldset[id]").forEach((el) => { if (!ids.includes(el.id)) ids.push(el.id); });
    return ids;
  }
  function goQuestion(idx: number) {
    const ids = questionIds();
    const id = ids[idx];
    const el = id ? document.getElementById(id) : null;
    const sec = el?.closest("[data-step-section]") as HTMLElement | null;
    const secNum = sec ? Number(sec.dataset.stepSection) : step;
    if (sec) setStep(secNum);
    setQuestionIdx(idx);
    if (id) setCurrentQuestionId(id);
    persistDraft({ step: secNum, questionIdx: idx });
  }
  function jumpToField(field: string) {
    const ids = questionIds();
    const idx = ids.indexOf(field === "goal" ? "goalGroup" : field);
    if (idx >= 0) goQuestion(idx);
  }
  function next() {
    const form = document.getElementById("visa-form") as HTMLFormElement | null;
    if (!form) return;
    setError(null); setFieldErrors({});
    if (!guided) {
      const e = step === 1 ? validateStep1(form) : step === 2 ? validateStep2(form) : null;
      if (e) { showFieldError(e); return; }
      setStep((v) => Math.min(3, v + 1)); return;
    }
    const ids = questionIds();
    const currentId = ids[questionIdx] ?? "";
    const currentError = validateCurrentQuestion(currentId, collectValues(form));
    if (currentError) { showFieldError(currentError); return; }
    // Country sanity rules (monthly vs yearly salary) for this question too.
    const curSecForCheck = document.getElementById(currentId)?.closest("[data-step-section]") as HTMLElement | null;
    const secCheckNum = Number(curSecForCheck?.dataset.stepSection ?? step);
    const stepError = secCheckNum === 1 ? validateStep1(form) : secCheckNum === 2 ? validateStep2(form) : validateStep3(form);
    if (stepError && (stepError.field === currentId || (currentId === "goalGroup" && stepError.field === "goal"))) {
      showFieldError(stepError); return;
    }
    const nextIdx = questionIdx + 1;
    const curSec = document.getElementById(ids[questionIdx])?.closest("[data-step-section]") as HTMLElement | null;
    const nextSec = nextIdx < ids.length ? document.getElementById(ids[nextIdx])?.closest("[data-step-section]") as HTMLElement | null : null;
    if (!nextSec || nextSec !== curSec) {
      const secNum = Number(curSec?.dataset.stepSection ?? step);
      const e = secNum === 1 ? validateStep1(form) : secNum === 2 ? validateStep2(form) : validateStep3(form);
      if (e) { showFieldError(e); jumpToField(e.field); return; }
    }
    if (nextIdx < ids.length) goQuestion(nextIdx);
  }
  function back() {
    setError(null);
    if (guided && questionIdx > 0) { goQuestion(questionIdx - 1); return; }
    setStep((v) => Math.max(1, v - 1));
  }
  function dontKnow() {
    const ids = questionIds();
    const currentId = ids[questionIdx] ?? "";
    if ((NO_DONT_KNOW_FIELDS as readonly string[]).includes(currentId)) return;
    const el = document.getElementById(currentId) as HTMLInputElement | HTMLSelectElement | null;
    if (el instanceof HTMLInputElement && el.type === "checkbox") {
      el.checked = false;
    } else if (el && "value" in el) {
      const opts = el instanceof HTMLSelectElement ? Array.from(el.options).map((o) => o.value) : [];
      el.value = opts.includes("unknown") ? "unknown" : opts.includes("none") ? "none" : "";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    persistDraft();
    next();
  }

  function handleFormKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    if (e.key !== "Enter") return;
    if (step !== 3) return;
    const target = e.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    if (tag === "textarea") return;
    e.preventDefault();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!submitByButtonRef.current) {
      return;
    }
    submitByButtonRef.current = false;
    setError(null);
    setFieldErrors({});
    const form = e.currentTarget;
    const e1 = validateStep1(form);
    if (e1) {
      showFieldError(e1);
      setStep(1); jumpToField(e1.field);
      return;
    }
    const e2 = validateStep2(form);
    if (e2) {
      showFieldError(e2);
      setStep(2); jumpToField(e2.field);
      return;
    }
    const e3 = validateStep3(form);
    if (e3) {
      showFieldError(e3); jumpToField(e3.field);
      return;
    }

    const fd = new FormData(form);
    const nationality = String(fd.get("nationality") ?? "").trim();
    const targetRegion = fd.get("targetRegion") as TargetRegion;
    const age = Number(fd.get("age"));
    const education = fd.get("education") as Education;
    const yearsExperience = Number(fd.get("yearsExperience"));
    const fieldOfWork = String(fd.get("fieldOfWork") ?? "").trim();
    const englishTest = fd.get("englishTest") as EnglishTest;
    const scoreStr = String(fd.get("testScore") ?? "").trim();
    const testScore =
      scoreStr === "" || englishTest === "none" ? null : Number(scoreStr);
    const savingsUsd = Number(fd.get("savingsUsd"));
    const goal = fd.get("goal") as Goal;
    const hasJobOffer = fd.get("hasJobOffer") === "on";
    const isNetherlands = targetRegion === "netherlands";
    const isNewZealand = targetRegion === "new-zealand";
    const nzPayRaw = String(fd.get("nzPayNzdHourly") ?? "").trim();
    const newZealandAnswers = isNewZealand
      ? {
          nzAccreditedOffer: (String(fd.get("nzAccreditedOffer") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
          nzPayNzdHourly: nzPayRaw === "" ? null : Number(nzPayRaw),
          nzSkilledWorkYears: Number(fd.get("nzSkilledWorkYears") ?? 0),
          nzQualificationPlace: (String(fd.get("nzQualificationPlace") ?? "overseas") || "overseas") as "new_zealand" | "overseas",
          nzIqaStatus: (String(fd.get("nzIqaStatus") ?? "unknown") || "unknown") as "done" | "exempt" | "not_yet" | "unknown",
          nzRegistration: fd.get("nzRegistration") === "on",
          nzGreenListTier1: (String(fd.get("nzGreenListTier1") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
        }
      : {};
    const isIreland = targetRegion === "ireland";
    const ieSalaryFormRaw = String(fd.get("ieSalaryEurYearly") ?? "").trim();
    const ieGradYearRaw = String(fd.get("ieGraduationYear") ?? "").trim();
    const irelandAnswers = isIreland
      ? {
          ieSalaryEurYearly: ieSalaryFormRaw === "" ? null : Number(ieSalaryFormRaw),
          ieCriticalSkillsListed: (String(fd.get("ieCriticalSkillsListed") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
          ieDegreeRelated: (String(fd.get("ieDegreeRelated") ?? "no") || "no") as "yes" | "no",
          ieGraduationYear: ieGradYearRaw === "" ? null : Number(ieGradYearRaw),
          ieGraduationPlace: (String(fd.get("ieGraduationPlace") ?? "other") || "other") as "ireland" | "other",
          ieContractLength: (String(fd.get("ieContractLength") ?? "unknown") || "unknown") as "2_plus" | "1_to_2" | "under_1" | "unknown",
          ieCareAgriRole: (String(fd.get("ieCareAgriRole") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
        }
      : {};
    const isSweden = targetRegion === "sweden";
    const seSalaryFormRaw = String(fd.get("seSalarySekMonthly") ?? "").trim();
    const seContractRaw = String(fd.get("seContractMonths") ?? "").trim();
    const swedenAnswers = isSweden
      ? {
          seSalarySekMonthly: seSalaryFormRaw === "" ? null : Number(seSalaryFormRaw),
          seContractMonths: seContractRaw === "" ? null : Number(seContractRaw),
          seExemptOccupation: (String(fd.get("seExemptOccupation") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
          seInsuranceUnion: (String(fd.get("seInsuranceUnion") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
        }
      : {};
    const isUae = targetRegion === "uae";
    const aeSalaryRaw = String(fd.get("aeSalaryAedMonthly") ?? "").trim();
    const uaeAnswers = isUae ? {
      aeSalaryAedMonthly: aeSalaryRaw === "" ? null : Number(aeSalaryRaw),
      aeMohreLevel: (String(fd.get("aeMohreLevel") ?? "unknown") || "unknown") as "1" | "2" | "3" | "4_5" | "unknown",
      aeAlreadyInUae: (String(fd.get("aeAlreadyInUae") ?? "no") || "no") as "yes" | "no",
    } : {};
    const isSpain = targetRegion === "spain";
    const esSalaryRaw = String(fd.get("esSalaryEurYearly") ?? "").trim();
    const esContractRaw = String(fd.get("esContractMonths") ?? "").trim();
    const esGradRaw = String(fd.get("esGraduationYear") ?? "").trim();
    const esIncomeRaw = String(fd.get("esRemoteIncomeEurMonthly") ?? "").trim();
    const esMonthsRaw = String(fd.get("esRemoteMonths") ?? "").trim();
    const spainAnswers = isSpain ? {
      esSalaryEurYearly: esSalaryRaw === "" ? null : Number(esSalaryRaw),
      esContractMonths: esContractRaw === "" ? null : Number(esContractRaw),
      esGraduationYear: esGradRaw === "" ? null : Number(esGradRaw),
      esHardToFillListed: (String(fd.get("esHardToFillListed") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      esRemoteWork: (String(fd.get("esRemoteWork") ?? "no") || "no") as "yes" | "no",
      esRemoteIncomeEurMonthly: esIncomeRaw === "" ? null : Number(esIncomeRaw),
      esRemoteMonths: esMonthsRaw === "" ? null : Number(esMonthsRaw),
      esSpanishClientsShare: (String(fd.get("esSpanishClientsShare") ?? "none") || "none") as "none" | "up_to_20" | "over_20",
      esFamilyCount: Number(fd.get("esFamilyCount") ?? 0),
    } : {};
    const isSingapore = targetRegion === "singapore";
    const sgSalaryRaw = String(fd.get("sgSalarySgdMonthly") ?? "").trim();
    const singaporeAnswers = isSingapore ? {
      sgSalarySgdMonthly: sgSalaryRaw === "" ? null : Number(sgSalaryRaw),
      sgFinancialSector: (String(fd.get("sgFinancialSector") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      sgDegreeTier: (String(fd.get("sgDegreeTier") ?? "unknown") || "unknown") as "top_tier" | "other_degree" | "none" | "unknown",
      sgShortageOccupation: (String(fd.get("sgShortageOccupation") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
    } : {};
    const isMalaysia = targetRegion === "malaysia";
    const mySalaryRaw = String(fd.get("mySalaryRmMonthly") ?? "").trim();
    const myRemoteRaw = String(fd.get("myRemoteIncomeUsdYearly") ?? "").trim();
    const myEpYearsRaw = String(fd.get("myEpYears") ?? "").trim();
    const malaysiaAnswers = isMalaysia ? {
      mySalaryRmMonthly: mySalaryRaw === "" ? null : Number(mySalaryRaw),
      myManufacturing: (String(fd.get("myManufacturing") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      myQualification: (String(fd.get("myQualification") ?? "unknown") || "unknown") as "degree" | "diploma" | "certificate" | "none" | "unknown",
      myRemoteIncomeUsdYearly: myRemoteRaw === "" ? null : Number(myRemoteRaw),
      myRemoteTech: (String(fd.get("myRemoteTech") ?? "unknown") || "unknown") as "tech" | "non_tech" | "unknown",
      myForeignEmployer: (String(fd.get("myForeignEmployer") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      myRemoteContract3Months: (String(fd.get("myRemoteContract3Months") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      myEpYears: myEpYearsRaw === "" ? null : Number(myEpYearsRaw),
      myTax2Years: (String(fd.get("myTax2Years") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
    } : {};
    const isSouthKorea = targetRegion === "south-korea";
    const krSalaryRaw = String(fd.get("krSalaryKrwYearly") ?? "").trim();
    const krExpRaw = String(fd.get("krRelatedExpYears") ?? "").trim();
    const krYearsRaw = String(fd.get("krYearsInKorea") ?? "").trim();
    const krIncomeRaw = String(fd.get("krLastYearIncomeKrw") ?? "").trim();
    const southKoreaAnswers = isSouthKorea ? {
      krSalaryKrwYearly: krSalaryRaw === "" ? null : Number(krSalaryRaw),
      krE7Type: (String(fd.get("krE7Type") ?? "unknown") || "unknown") as "e7_1" | "e7_2" | "e7_3" | "unknown",
      krJobListed: (String(fd.get("krJobListed") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      krDegreeRelated: (String(fd.get("krDegreeRelated") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      krDegreeStem: (String(fd.get("krDegreeStem") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      krRelatedExpYears: krExpRaw === "" ? null : Number(krExpRaw),
      krTopik: (String(fd.get("krTopik") ?? "none") || "none") as "none" | "1" | "2" | "3" | "4" | "5" | "6",
      krInKorea: (String(fd.get("krInKorea") ?? "no") || "no") as "yes" | "no",
      krYearsInKorea: krYearsRaw === "" ? null : Number(krYearsRaw),
      krLastYearIncomeKrw: krIncomeRaw === "" ? null : Number(krIncomeRaw),
    } : {};
    const isPortugal = targetRegion === "portugal";
    const ptSalaryRaw = String(fd.get("ptSalaryEurMonthly") ?? "").trim();
    const ptContractRaw = String(fd.get("ptContractMonths") ?? "").trim();
    const ptRemoteRaw = String(fd.get("ptRemoteIncomeEurMonthly") ?? "").trim();
    const ptFamilyRaw = String(fd.get("ptFamilyCount") ?? "").trim();
    const portugalAnswers = isPortugal ? {
      ptSalaryEurMonthly: ptSalaryRaw === "" ? null : Number(ptSalaryRaw),
      ptContractMonths: ptContractRaw === "" ? null : Number(ptContractRaw),
      ptTechVisaCertified: (String(fd.get("ptTechVisaCertified") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      ptRemoteWork: (String(fd.get("ptRemoteWork") ?? "no") || "no") as "yes" | "no",
      ptRemoteIncomeEurMonthly: ptRemoteRaw === "" ? null : Number(ptRemoteRaw),
      ptRemoteForeign: (String(fd.get("ptRemoteForeign") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      ptFamilyCount: ptFamilyRaw === "" ? null : Number(ptFamilyRaw),
      ptPortugueseLevel: (String(fd.get("ptPortugueseLevel") ?? "none") || "none") as "none" | "a1" | "a2" | "b1_plus",
    } : {};
    const isJapan = targetRegion === "japan";
    const jpSalaryRaw = String(fd.get("jpSalaryJpyYearly") ?? "").trim();
    const jpExpRaw = String(fd.get("jpRelatedExpYears") ?? "").trim();
    const japanAnswers = isJapan ? {
      jpSalaryJpyYearly: jpSalaryRaw === "" ? null : Number(jpSalaryRaw),
      jpJobType: (String(fd.get("jpJobType") ?? "other") || "other") as "engineer" | "humanities" | "international" | "international_graduate" | "research" | "management" | "other",
      jpDegreeRelated: (String(fd.get("jpDegreeRelated") ?? "no") || "no") as "yes" | "no",
      jpRelatedExpYears: jpExpRaw === "" ? null : Number(jpExpRaw),
      jpJlpt: (String(fd.get("jpJlpt") ?? "none") || "none") as "none" | "n5_n3" | "n2" | "n1",
      jpJapaneseDegree: (String(fd.get("jpJapaneseDegree") ?? "no") || "no") as "yes" | "no",
      jpListedUniversity: (String(fd.get("jpListedUniversity") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
      jpMba: (String(fd.get("jpMba") ?? "no") || "no") as "yes" | "no",
    } : {};
    const nlSalaryRaw = String(fd.get("nlSalaryEurMonthly") ?? "").trim();
    const gradYearRaw = String(fd.get("graduationYear") ?? "").trim();
    const netherlandsAnswers = isNetherlands
      ? {
          nlSalaryEurMonthly: nlSalaryRaw === "" ? null : Number(nlSalaryRaw),
          nlRecognisedSponsor: (String(fd.get("nlRecognisedSponsor") ?? "unknown") || "unknown") as "yes" | "no" | "unknown",
          graduationYear: gradYearRaw === "" ? null : Number(gradYearRaw),
          graduationPlace: (String(fd.get("graduationPlace") ?? "other") || "other") as "netherlands" | "foreign_top200" | "erasmus_mundus" | "other",
          degreeEnglishTaught: fd.get("degreeEnglishTaught") === "on",
        }
      : {};

    setSubmitting(true);
    trackEvent("check_started", targetRegion);
    try {
      // Random device id for the guest daily limit (3 free checks/day).
      const deviceId = getOrCreateDeviceId();
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(deviceId ? { "x-device-id": deviceId } : {}) },
        body: JSON.stringify({
          submissionKey: submissionKey(
            { nationality, targetRegion, age, education, yearsExperience, fieldOfWork, englishTest, testScore, savingsUsd, goal, hasJobOffer, ...netherlandsAnswers, ...newZealandAnswers, ...irelandAnswers, ...swedenAnswers, ...uaeAnswers, ...spainAnswers, ...japanAnswers, ...singaporeAnswers, ...malaysiaAnswers, ...southKoreaAnswers, ...portugalAnswers },
            new Date().toISOString().slice(0, 10),
          ),
          nationality,
          targetRegion,
          age,
          education,
          yearsExperience,
          fieldOfWork,
          englishTest,
          testScore,
          savingsUsd,
          goal,
          hasJobOffer,
          ...netherlandsAnswers,
          ...newZealandAnswers,
          ...irelandAnswers,
          ...swedenAnswers,
          ...uaeAnswers,
          ...spainAnswers,
          ...japanAnswers,
          ...singaporeAnswers,
          ...malaysiaAnswers,
          ...southKoreaAnswers, ...portugalAnswers,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Something went wrong. Your answers are still here — please try again.");
        setSubmitting(false);
        return;
      }
      if (!Array.isArray(data.pathways)) {
        setError("Something went wrong. Your answers are still here — please try again.");
        setSubmitting(false);
        return;
      }
      sessionStorage.setItem(
        RESULT_STORAGE_KEY,
        JSON.stringify({
          overall_score: typeof data.overall_score === "number" ? data.overall_score : 0,
          summary: typeof data.summary === "string" ? data.summary : "",
          pathways: data.pathways,
          profileSummary: {
            nationality,
            targetRegion,
            age,
            education,
            yearsExperience,
            fieldOfWork,
            englishTest,
            testScore,
            savingsUsd,
            goal,
            hasJobOffer,
            ...netherlandsAnswers,
            ...newZealandAnswers,
            ...irelandAnswers,
            ...swedenAnswers,
            ...uaeAnswers,
            ...spainAnswers,
            ...japanAnswers,
            ...singaporeAnswers,
            ...malaysiaAnswers,
            ...southKoreaAnswers, ...portugalAnswers,
          },
        }),
      );
      const logEntry = {
        submittedAt: new Date().toISOString(),
        nationality,
        targetRegion,
        goal,
        fieldOfWork,
      };
      try { localStorage.removeItem(FORM_DRAFT_KEY); } catch { /* helper only */ }
      pendingValuesRef.current = null;
      pushRecentSubmission(logEntry);
      trackEvent("check_completed", targetRegion);
      router.push("/results");
    } catch {
      setError("No connection. Your answers are still here — please try again.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 pt-4 pb-28 sm:px-6 sm:pt-6 sm:pb-28">
      <div className="mb-4">
        <div data-testid="form-top-row" className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">Tell us about yourself</h1>
          <ChecksRemaining />
        </div>
        <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-400">One question at a time · free · no card</p>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
          Your answers are saved so we can make your result. Never type passport or bank numbers.{" "}
          <Link href="/privacy" className="tap-target inline-flex items-center font-semibold text-indigo-700 dark:text-indigo-300 hover:underline">Privacy in plain words</Link>
        </p>
        <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-400">
          Draft answers stay in this browser for up to 7 days, then they are deleted.{" "}
          <button type="button" className="inline-flex min-h-11 items-center font-semibold text-indigo-700 dark:text-indigo-300" onClick={() => { try { localStorage.removeItem(FORM_DRAFT_KEY); } catch { /* helper only */ } window.location.reload(); }}>Clear draft now</button>
        </p>
        <button type="button" onClick={() => { setGuided(!guided); persistDraft({ guided: !guided }); }} className="inline-flex min-h-11 items-center text-[13px] font-semibold text-indigo-700 dark:text-indigo-300">{guided ? "Show all questions" : "One question at a time"}</button>
        
        {/* Sample profiles: compact link row once a country is chosen */}
        {selectedRegionLabel ? (
          <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-300">
            Sample:{" "}
            {DEMO_PRESETS.map((preset, i) => (
              <span key={preset.id}>
                {i > 0 ? " · " : ""}
                <button
                  type="button"
                  aria-pressed={pendingSample?.id === preset.id}
                  onClick={() => setPendingSample(preset)}
                  className="tap-target inline-flex items-center font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {preset.flag} Sample: {preset.title.split(" to ")[0]}
                </button>
              </span>
            ))}
          </p>
        ) : (
        <details className="mt-1 text-[13px] text-slate-600 dark:text-slate-300">
          <summary className="tap-target flex cursor-pointer items-center font-semibold text-indigo-600 dark:text-indigo-400">Try a sample instead</summary>
          <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1">
            {DEMO_PRESETS.map((preset) => (
              <button key={preset.id} type="button" aria-pressed={pendingSample?.id === preset.id} onClick={() => setPendingSample(preset)} className="tap-target inline-flex items-center font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                {preset.flag} Sample: {preset.title.split(" to ")[0]}
              </button>
            ))}
          </p>
        </details>
        )}

        {pendingSample ? (
          <div
            aria-live="polite"
            className="mt-4 rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/40 px-4 py-3"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {pendingSample.flag} {pendingSample.title}
            </p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              {pendingSample.description}
            </p>
            <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-400">
              This is a sample person, not your answers. Your form stays as it is.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={confirmSample}
                className="tap-target rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-[var(--ring)]"
              >
                See sample result
              </button>
              <button
                type="button"
                onClick={() => setPendingSample(null)}
                className="tap-target rounded-lg border border-slate-300 dark:border-slate-700 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-[var(--ring)]"
              >
                Not now
              </button>
            </div>
          </div>
        ) : null}

        {comingSoonRegionLabel ? (
          <div
            data-testid="coming-soon-region-notice"
            className="mt-4 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-sm text-amber-800 dark:text-amber-300"
            role="status"
          >
            Live scoring for <span className="font-semibold">{comingSoonRegionLabel}</span> is coming soon.
            Please pick Canada, the UK, the USA, Germany, the Netherlands, Australia, New Zealand, Ireland, Sweden, UAE, Spain, Japan, Singapore, or Malaysia below.
          </div>
        ) : null}
        {selectedRegionLabel ? (
          <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-card px-3 py-2 text-sm text-slate-800 dark:text-slate-200">
            Selected region: <span className="font-semibold">{selectedRegionLabel}</span>
          </div>
        ) : null}
      </div>

      <div className="mb-4">
        <div className="mb-3 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>
            {guided ? `Question ${Math.min(questionIdx + 1, questionTotal)} of ${questionTotal}` : `Step ${step} of ${STEPS.length}`}
          </span>
          <span className="text-slate-700 dark:text-slate-300 font-semibold">{STEPS[step - 1]?.title}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        {!guided && <div className="mt-4 flex gap-2">
          {STEPS.map((s) => (
            <div
              key={s.id}
              className={`flex-1 rounded-md border px-2 py-2 text-center text-xs transition-colors ${
                step === s.id
                  ? "border-accent bg-[var(--accent-soft)] text-indigo-950 dark:text-white font-semibold shadow-sm"
                  : step > s.id
                    ? "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-medium"
                    : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-medium"
              }`}
            >
              {s.short}
            </div>
          ))}
        </div>}
      </div>

      <form
        id="visa-form"
        noValidate
        onSubmit={handleSubmit}
        onChange={saveDraft}
        onKeyDown={handleFormKeyDown}
        className="space-y-6"
      >
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-card p-6 shadow-soft">
          {/* Keep all inputs mounted so final submit includes every field */}
          <div data-step-section="1" className={step === 1 ? "space-y-5" : "hidden"} aria-hidden={step !== 1}>
            <div>
              <label htmlFor="nationality" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Your nationality (passport country)
              </label>
              <select
                id="nationality"
                name="nationality"
                required
                defaultValue=""
                className={inputClass}
              >
                <option value="" disabled>Select…</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {fieldError("nationality")}
            </div>
            <div>
              <label htmlFor="targetRegion" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Where do you want to move?
              </label>
              <select
                id="targetRegion"
                name="targetRegion"
                required
                value={targetRegionValue}
                onChange={(e) => setTargetRegionValue(e.target.value as TargetRegion)}
                className={inputClass}
              >
                <option value="" disabled>Select…</option>
                {REGIONS.map((r) => {
                  const live = CERTIFIED_TARGET_REGIONS.has(r.value);
                  return (
                    <option key={r.id} value={r.value} disabled={!live}>
                      {live ? r.label : `${r.label} — Coming soon`}
                    </option>
                  );
                })}
              </select>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Live scoring: Canada, UK, USA, Germany, Netherlands, Australia, New Zealand, Ireland, Sweden, UAE, Spain, Japan, Singapore, Malaysia, South Korea, Portugal. Other regions are coming soon.
              </p>
              {fieldError("targetRegion")}
            </div>
            <div>
              <label htmlFor="age" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Your age
              </label>
              <input
                id="age"
                name="age"
                type="number"
                required
                min={18}
                max={80}
                placeholder="Example: 29"
                className={inputClass}
              />
              {fieldError("age")}
            </div>
          </div>

          <div data-step-section="2" className={step === 2 ? "space-y-5" : "hidden"} aria-hidden={step !== 2}>
            <div>
              <label htmlFor="education" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Highest education completed
              </label>
              <select
                id="education"
                name="education"
                required
                defaultValue=""
                className={inputClass}
              >
                <option value="" disabled>Select…</option>
                <option value="high_school">High School</option>
                <option value="bachelor">Bachelor&apos;s Degree</option>
                <option value="master">Master&apos;s Degree</option>
                <option value="phd">PhD / Doctorate</option>
              </select>
              {fieldError("education")}
            </div>
            <div>
              <label htmlFor="yearsExperience" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Years of skilled work experience
              </label>
              <input
                id="yearsExperience"
                name="yearsExperience"
                type="number"
                required
                min={0}
                max={60}
                placeholder="Example: 4"
                className={inputClass}
              />
              {fieldError("yearsExperience")}
            </div>
            <div>
              <label htmlFor="fieldOfWork" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                What kind of work do you do?
              </label>
              <select
                id="fieldOfWork"
                name="fieldOfWork"
                required
                defaultValue=""
                className={inputClass}
              >
                <option value="" disabled>Select…</option>
                {FIELD_OF_WORK_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              {fieldError("fieldOfWork")}
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                id="hasJobOffer"
                name="hasJobOffer"
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-accent focus:ring-accent"
              />
              <span>I already have a job offer in that country</span>
            </label>
            {targetRegionValue === "netherlands" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Netherlands questions
                </p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  The Netherlands score depends mainly on salary. 2027 minimum needed (IND is the Dutch immigration office), gross per
                  month <strong>without holiday allowance</strong>: €6,168 age 30+, €4,523 under
                  30, €3,241 for qualifying recent graduates. Amounts change every 1 January.
                </p>
                <div>
                  <label htmlFor="nlSalaryEurMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Offered salary (euros per month, without holiday allowance)
                  </label>
                  <input
                    id="nlSalaryEurMonthly"
                    name="nlSalaryEurMonthly"
                    type="number"
                    min={0}
                    step={50}
                    placeholder="Example: 6000 — leave blank if no offer yet"
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Careful: Dutch offers often include 8% holiday allowance. The Dutch immigration office does not count
                    it, so enter the amount without it.
                  </p>
                  {fieldError("nlSalaryEurMonthly")}
                </div>
                <div>
                  <label htmlFor="nlRecognisedSponsor" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Is the company on the Dutch government's approved-company list? (official name: IND recognised sponsor)
                  </label>
                  <select id="nlRecognisedSponsor" name="nlRecognisedSponsor" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know</option>
                    <option value="yes">Yes, approved company</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="graduationYear" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Year you finished your highest degree
                  </label>
                  <input
                    id="graduationYear"
                    name="graduationYear"
                    type="number"
                    min={1950}
                    placeholder="Example: 2024"
                    className={inputClass}
                  />
                  {fieldError("graduationYear")}
                </div>
                <div>
                  <label htmlFor="graduationPlace" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Where did you graduate?
                  </label>
                  <select id="graduationPlace" name="graduationPlace" defaultValue="other" className={inputClass}>
                    <option value="other">Other university</option>
                    <option value="netherlands">Netherlands</option>
                    <option value="foreign_top200">Foreign top-200 university (master&apos;s/PhD)</option>
                    <option value="erasmus_mundus">Erasmus Mundus master</option>
                  </select>
                </div>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    id="degreeEnglishTaught"
                    name="degreeEnglishTaught"
                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-accent focus:ring-accent"
                  />
                  <span>My degree was taught in English or Dutch</span>
                </label>
              </div>
            ) : null}
            {targetRegionValue === "new-zealand" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  New Zealand questions
                </p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Every New Zealand route needs a job offer from a company approved by
                  Immigration NZ. The points route needs 6 points and pay of at least{" "}
                  <strong>NZD $35/hour</strong> (minimum pay from 9 March 2026).
                  Never pay anyone for a job offer.
                </p>
                <div>
                  <label htmlFor="nzAccreditedOffer" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Do you have a New Zealand job offer from a company approved by Immigration NZ? (official name: accredited employer)
                  </label>
                  <select id="nzAccreditedOffer" name="nzAccreditedOffer" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know / no offer yet</option>
                    <option value="yes">Yes, approved-company offer</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nzPayNzdHourly" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Offered pay (NZD per hour)
                  </label>
                  <input
                    id="nzPayNzdHourly"
                    name="nzPayNzdHourly"
                    type="number"
                    min={0}
                    step={0.5}
                    placeholder="Example: 40 — leave blank if no offer yet"
                    className={inputClass}
                  />
                  {fieldError("nzPayNzdHourly")}
                </div>
                <div>
                  <label htmlFor="nzSkilledWorkYears" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Skilled work experience in New Zealand (full-time, paid at or above the minimum pay)
                  </label>
                  <select id="nzSkilledWorkYears" name="nzSkilledWorkYears" defaultValue="0" className={inputClass}>
                    <option value="0">None yet</option>
                    <option value="0.5">Under 1 year</option>
                    <option value="1">1 year</option>
                    <option value="1.5">1.5 years</option>
                    <option value="2">2 years or more</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    This adds extra points: 1 year = 1, 1.5 years = 2, 2 years = 3.
                    Work outside New Zealand adds no points for this route.
                  </p>
                </div>
                <div>
                  <label htmlFor="nzQualificationPlace" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Where is your highest qualification from?
                  </label>
                  <select id="nzQualificationPlace" name="nzQualificationPlace" defaultValue="overseas" className={inputClass}>
                    <option value="overseas">Outside New Zealand</option>
                    <option value="new_zealand">New Zealand</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nzIqaStatus" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Has New Zealand checked your degree? (official name: NZQA IQA assessment)
                  </label>
                  <select id="nzIqaStatus" name="nzIqaStatus" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know</option>
                    <option value="done">Yes, IQA done</option>
                    <option value="exempt">Exempt — on the official exempt list</option>
                    <option value="not_yet">Not yet</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nzGreenListTier1" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Is your exact job on New Zealand's most-needed jobs list, fastest group? (official name: Green List Tier 1) Do not guess.
                  </label>
                  <select id="nzGreenListTier1" name="nzGreenListTier1" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — I will check the official list</option>
                    <option value="yes">Yes, fastest-group job</option>
                    <option value="no">No</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    We never guess from your job title. Check your exact job on
                    immigration.govt.nz.
                  </p>
                </div>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    id="nzRegistration"
                    name="nzRegistration"
                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-accent focus:ring-accent"
                  />
                  <span>I hold New Zealand occupational registration</span>
                </label>
              </div>
            ) : null}
            {targetRegionValue === "ireland" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Ireland questions
                </p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Both Ireland permits need a job offer in Ireland first — tick
                  &ldquo;I already have a job offer&rdquo; above only if it is an
                  Irish offer. 2026 salary bands (from 1 March 2026, before tax,
                  bonuses do not count): Critical Skills <strong>€40,904/year</strong>,
                  General <strong>€36,605/year</strong>. No government English
                  test for Ireland. Never pay anyone for a permit — your employer
                  cannot charge you the permit fee.
                </p>
                <div>
                  <label htmlFor="ieSalaryEurYearly" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Offered salary (euros per year, before tax, without bonuses)
                  </label>
                  <input
                    id="ieSalaryEurYearly"
                    name="ieSalaryEurYearly"
                    type="number"
                    min={0}
                    step={100}
                    value={ieSalaryRaw}
                    onChange={(e) => setIeSalaryRaw(e.target.value)}
                    placeholder="Example: 42000 — leave blank if you don't know / no offer yet"
                    className={inputClass}
                  />
                  {(() => {
                    const sal = Number(ieSalaryRaw);
                    if (!ieSalaryRaw.trim() || !Number.isFinite(sal) || sal <= 0) return null;
                    if (sal < 36605)
                      return (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          That is €{(36605 - sal).toLocaleString("en-IE")} below the
                          2026 General band of €36,605/year. Lower bands exist only
                          for Irish recent graduates (€34,009) and named care or
                          agriculture roles (€32,691).
                        </p>
                      );
                    if (sal < 40904)
                      return (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          That meets the 2026 General band (€36,605) and is
                          €{(40904 - sal).toLocaleString("en-IE")} below the Critical
                          Skills band of €40,904/year (recent graduates: €36,848).
                        </p>
                      );
                    return null;
                  })()}
                  {fieldError("ieSalaryEurYearly")}
                </div>
                {(() => {
                  const sal = Number(ieSalaryRaw);
                  const inCareBand =
                    ieSalaryRaw.trim() !== "" && Number.isFinite(sal) && sal >= 32691 && sal < 36605;
                  return inCareBand ? (
                    <div>
                      <label htmlFor="ieCareAgriRole" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        Is the job one of these named roles: horticulture worker, meat
                        processor operative, health care assistant, or home support worker?
                      </label>
                      <select id="ieCareAgriRole" name="ieCareAgriRole" defaultValue="unknown" className={inputClass}>
                        <option value="unknown">Don&apos;t know</option>
                        <option value="yes">Yes, one of these named roles</option>
                        <option value="no">No, a different job</option>
                      </select>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Only these named roles can use the lower 2026 band of €32,691/year.
                      </p>
                    </div>
                  ) : null;
                })()}
                <div>
                  <label htmlFor="ieCriticalSkillsListed" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Is your exact job on Ireland&apos;s Critical Skills list? Do not guess.
                  </label>
                  <select id="ieCriticalSkillsListed" name="ieCriticalSkillsListed" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — I will check the official list</option>
                    <option value="yes">Yes, my exact job is on the list</option>
                    <option value="no">No, it is not on the list</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Job title alone is not enough — some jobs need a named special
                    skill. Check the{" "}
                    <a
                      href="https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/employment-permit-eligibility/highly-skilled-eligible-occupations-list/critical%20skills%20occupations%20list.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tap-target inline-flex items-center font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      official Critical Skills list ↗
                    </a>
                    . Don&apos;t know means we cannot pass Critical Skills yet.
                  </p>
                </div>
                <div>
                  <label htmlFor="ieDegreeRelated" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Is your degree related to this job?
                  </label>
                  <select id="ieDegreeRelated" name="ieDegreeRelated" defaultValue="no" className={inputClass}>
                    <option value="no">No / no degree</option>
                    <option value="yes">Yes, related degree</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ieGraduationYear" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Year you finished your highest degree
                  </label>
                  <input
                    id="ieGraduationYear"
                    name="ieGraduationYear"
                    type="number"
                    min={1950}
                    placeholder="Example: 2024"
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Recent graduates (degree within the last 12 months) get lower
                    2026 bands. We ask the year only, so check your exact dates.
                  </p>
                  {fieldError("ieGraduationYear")}
                </div>
                <div>
                  <label htmlFor="ieGraduationPlace" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Where did you graduate?
                  </label>
                  <select id="ieGraduationPlace" name="ieGraduationPlace" defaultValue="other" className={inputClass}>
                    <option value="other">Outside Ireland</option>
                    <option value="ireland">Ireland</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ieContractLength" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Contract length in the offer
                  </label>
                  <select id="ieContractLength" name="ieContractLength" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know / no offer yet</option>
                    <option value="2_plus">2 years or more</option>
                    <option value="1_to_2">1 to under 2 years</option>
                    <option value="under_1">Under 1 year</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Critical Skills needs 2 years or more. Shorter contracts use
                    the General permit.
                  </p>
                </div>
              </div>
            ) : null}
            {targetRegionValue === "uae" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">UAE questions — no PR</p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  UAE is job-first and gives <strong>no PR</strong>. Tick &ldquo;I already
                  have a job offer&rdquo; above only for a UAE offer. Green Visa:{" "}
                  <strong>AED 15,000/month</strong>. Golden skilled:{" "}
                  <strong>AED 30,000/month</strong>. Family: AED 4,000/month.
                  Employer applies — never pay an agent for a visa.
                </p>
                <div>
                  <label htmlFor="aeSalaryAedMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Offered salary (AED per month, in your UAE contract)</label>
                  <input id="aeSalaryAedMonthly" name="aeSalaryAedMonthly" type="number" min={0} step={100}
                    placeholder="Example: 15000 — leave blank if no offer yet" className={inputClass} />
                  {fieldError("aeSalaryAedMonthly")}
                </div>
                <div>
                  <label htmlFor="aeMohreLevel" className="text-sm font-medium text-slate-800 dark:text-slate-200">Your MoHRE job level? Do not guess from job title.</label>
                  <select id="aeMohreLevel" name="aeMohreLevel" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — check permit/offer</option>
                    <option value="1">Level 1 — manager / executive</option>
                    <option value="2">Level 2 — professional</option>
                    <option value="3">Level 3</option>
                    <option value="4_5">Level 4 or 5</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Green needs level 1–3. Golden needs level 1–2. Don&apos;t know never passes.</p>
                </div>
                <div>
                  <label htmlFor="aeAlreadyInUae" className="text-sm font-medium text-slate-800 dark:text-slate-200">Are you already in the UAE with a valid contract/permit?</label>
                  <select id="aeAlreadyInUae" name="aeAlreadyInUae" defaultValue="no" className={inputClass}>
                    <option value="no">No</option>
                    <option value="yes">Yes, already in UAE</option>
                  </select>
                </div>
              </div>
            ) : null}
            {targetRegionValue === "spain" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Spain questions</p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Two routes: <strong>EU Blue Card</strong> needs a Spanish offer,
                  salary <strong>€41,356.36/year</strong> in 2026 (reduced
                  €33,085.09 recent graduate / hard-to-fill). <strong>Teleworker</strong> needs
                  foreign remote income <strong>€2,442/month</strong>. Yearly vs
                  monthly — check units. PR after 5 years, citizenship 10 years.
                </p>
                <div>
                  <label htmlFor="esSalaryEurYearly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Spanish offer salary (euros per YEAR, gross)</label>
                  <input id="esSalaryEurYearly" name="esSalaryEurYearly" type="number" min={0} step={100} placeholder="Example: 45000 — leave blank if no Spanish offer" className={inputClass} />
                  {fieldError("esSalaryEurYearly")}
                </div>
                <div>
                  <label htmlFor="esContractMonths" className="text-sm font-medium text-slate-800 dark:text-slate-200">Spanish contract length</label>
                  <select id="esContractMonths" name="esContractMonths" defaultValue="" className={inputClass}>
                    <option value="">Don&apos;t know / no offer yet</option>
                    <option value="3">Under 6 months</option>
                    <option value="6">6 to under 12 months</option>
                    <option value="12">1 year or more / permanent</option>
                  </select>
                  {fieldError("esContractMonths")}
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Blue Card needs 6 months or more.</p>
                </div>
                <div>
                  <label htmlFor="esGraduationYear" className="text-sm font-medium text-slate-800 dark:text-slate-200">Year you finished your highest qualification</label>
                  <input id="esGraduationYear" name="esGraduationYear" type="number" min={1950} max={2026} placeholder="Example: 2024" className={inputClass} />
                  {fieldError("esGraduationYear")}
                </div>
                <div>
                  <label htmlFor="esHardToFillListed" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your job a manager/professional role on Spain&apos;s hard-to-fill list? Do not guess.</label>
                  <select id="esHardToFillListed" name="esHardToFillListed" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — check official list</option>
                    <option value="yes">Yes, exact job is listed</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="esRemoteWork" className="text-sm font-medium text-slate-800 dark:text-slate-200">Do you work remotely for a company/clients outside Spain?</label>
                  <select id="esRemoteWork" name="esRemoteWork" defaultValue="no" className={inputClass}>
                    <option value="no">No</option>
                    <option value="yes">Yes, foreign remote work</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="esRemoteIncomeEurMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Remote income (euros per MONTH, gross)</label>
                  <input id="esRemoteIncomeEurMonthly" name="esRemoteIncomeEurMonthly" type="number" min={0} step={50} placeholder="Example: 3000 — leave blank if none" className={inputClass} />
                  {fieldError("esRemoteIncomeEurMonthly")}
                </div>
                <div>
                  <label htmlFor="esRemoteMonths" className="text-sm font-medium text-slate-800 dark:text-slate-200">Months with this foreign employer/clients</label>
                  <input id="esRemoteMonths" name="esRemoteMonths" type="number" min={0} max={600} placeholder="Example: 12" className={inputClass} />
                  {fieldError("esRemoteMonths")}
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Teleworker needs 3 months or more.</p>
                </div>
                <div>
                  <label htmlFor="esSpanishClientsShare" className="text-sm font-medium text-slate-800 dark:text-slate-200">If self-employed, share of work for Spanish clients</label>
                  <select id="esSpanishClientsShare" name="esSpanishClientsShare" defaultValue="none" className={inputClass}>
                    <option value="none">None / I am an employee</option>
                    <option value="up_to_20">1–20%</option>
                    <option value="over_20">Over 20%</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="esFamilyCount" className="text-sm font-medium text-slate-800 dark:text-slate-200">Family members coming with you (teleworker income adds)</label>
                  <select id="esFamilyCount" name="esFamilyCount" defaultValue="0" className={inputClass}>
                    <option value="0">Just me</option>
                    <option value="1">1 family member (+€916/month)</option>
                    <option value="2">2 family members</option>
                    <option value="3">3 or more</option>
                  </select>
                  {fieldError("esFamilyCount")}
                </div>
              </div>
            ) : null}
            {targetRegionValue === "singapore" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Singapore questions</p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Singapore needs a <strong>Singapore job offer first</strong> — tick the
                  job-offer box above only for a Singapore offer. EP salary floor rises
                  with age (from 1 Jan 2027 <strong>S$6,000/month</strong> at 23 or below
                  to <strong>S$11,500</strong> at 45+). COMPASS needs 40 points; we show
                  your <strong>known points only</strong> — your employer must run MOM SAT.
                  PR is discretionary, no promise. No English test.
                </p>
                <div>
                  <label htmlFor="sgSalarySgdMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Singapore offer salary (fixed S$ per MONTH)</label>
                  <input id="sgSalarySgdMonthly" name="sgSalarySgdMonthly" type="number" min={0} step={100} placeholder="Example: 8000 — leave blank if no Singapore offer" className={inputClass} />
                  {fieldError("sgSalarySgdMonthly")}
                </div>
                <div>
                  <label htmlFor="sgFinancialSector" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is the employer in financial services? (higher salary floor)</label>
                  <select id="sgFinancialSector" name="sgFinancialSector" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — we show both floors</option>
                    <option value="yes">Yes, financial services</option>
                    <option value="no">No, other sector</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sgDegreeTier" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your degree from a top-tier university? Do not guess.</label>
                  <select id="sgDegreeTier" name="sgDegreeTier" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — counts as 0 known points</option>
                    <option value="top_tier">Yes, top-tier university degree (20 known points, self-declared)</option>
                    <option value="other_degree">No, other degree (10 known points, self-declared)</option>
                    <option value="none">No degree (0 points)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sgShortageOccupation" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your job on MOM&apos;s Shortage Occupation List?</label>
                  <select id="sgShortageOccupation" name="sgShortageOccupation" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — counts as 0 bonus</option>
                    <option value="yes">Yes (+10 to +20 points, depends on firm)</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>
            ) : null}
            {targetRegionValue === "malaysia" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Malaysia questions</p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Malaysia has <strong>no automatic PR</strong> from work passes. Tick the
                  job-offer box above only for a <strong>Malaysian</strong> offer.
                  Employment Pass needs <strong>basic salary RM5,000/month or more</strong> from
                  1 Jun 2026 (manufacturing RM7,000) — allowances and bonus do not count.
                  Remote DE Rantau needs <strong>USD36,000/year tech</strong> or{" "}
                  <strong>USD60,000/year non-tech</strong> from a foreign employer, from 1 Dec 2026.
                </p>
                <div>
                  <label htmlFor="mySalaryRmMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Malaysian offer basic salary (RM per MONTH, no allowances/bonus)</label>
                  <input id="mySalaryRmMonthly" name="mySalaryRmMonthly" type="number" min={0} step={100} placeholder="Example: 8000 — leave blank if no Malaysian offer" className={inputClass} />
                  {fieldError("mySalaryRmMonthly")}
                </div>
                <div>
                  <label htmlFor="myManufacturing" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is the Malaysian job in manufacturing?</label>
                  <select id="myManufacturing" name="myManufacturing" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — RM5,000-6,999 needs a sector check</option>
                    <option value="yes">Yes, manufacturing (floor RM7,000)</option>
                    <option value="no">No, other sector (floor RM5,000)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="myQualification" className="text-sm font-medium text-slate-800 dark:text-slate-200">Your highest qualification</label>
                  <select id="myQualification" name="myQualification" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know</option>
                    <option value="degree">Degree or above (needs 3+ years relevant experience)</option>
                    <option value="diploma">Diploma (needs 5+ years)</option>
                    <option value="certificate">Technical certificate (needs 7+ years)</option>
                    <option value="none">None of these</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="myRemoteIncomeUsdYearly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Remote income (USD per YEAR, foreign employer/clients)</label>
                  <input id="myRemoteIncomeUsdYearly" name="myRemoteIncomeUsdYearly" type="number" min={0} step={1000} placeholder="Example: 40000 — leave blank if no remote work" className={inputClass} />
                  {fieldError("myRemoteIncomeUsdYearly")}
                </div>
                <div>
                  <label htmlFor="myRemoteTech" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your remote job tech/digital or non-tech?</label>
                  <select id="myRemoteTech" name="myRemoteTech" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — we use the USD60,000 bar, never guess tech</option>
                    <option value="tech">Tech/digital (USD36,000/year)</option>
                    <option value="non_tech">Non-tech (USD60,000/year)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="myForeignEmployer" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your remote employer/clients outside Malaysia?</label>
                  <select id="myForeignEmployer" name="myForeignEmployer" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know</option>
                    <option value="yes">Yes, foreign employer/clients only</option>
                    <option value="no">No, Malaysian employer/clients</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="myRemoteContract3Months" className="text-sm font-medium text-slate-800 dark:text-slate-200">Did your remote contract start 3+ months ago?</label>
                  <select id="myRemoteContract3Months" name="myRemoteContract3Months" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know</option>
                    <option value="yes">Yes, 3+ months ago</option>
                    <option value="no">No, under 3 months</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="myEpYears" className="text-sm font-medium text-slate-800 dark:text-slate-200">Years already on Malaysia Employment Pass (for RP-T, optional)</label>
                  <input id="myEpYears" name="myEpYears" type="number" min={0} step={1} placeholder="Example: 3 — leave blank if never" className={inputClass} />
                  {fieldError("myEpYears")}
                </div>
                <div>
                  <label htmlFor="myTax2Years" className="text-sm font-medium text-slate-800 dark:text-slate-200">Paid Malaysia tax for the last 2 years? (for RP-T)</label>
                  <select id="myTax2Years" name="myTax2Years" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know / not yet</option>
                    <option value="yes">Yes, last 2 years</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>
            ) : null}
            {targetRegionValue === "south-korea" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">South Korea questions</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  South Korea needs a <strong>job offer in Korea first</strong> — tick the
                  job-offer box above only for a Korea offer. 2026 pay floor:{" "}
                  <strong>E-7-1 KRW 31,120,000/year</strong>,{" "}
                  <strong>E-7-2/E-7-3 KRW 25,890,000/year</strong>. These floors{" "}
                  <strong>expire 31 December 2026</strong> — review January 2027.
                  Some jobs have their own pay rule. Spouse cannot work on F-3 family visa alone.
                </p>
                <div>
                  <label htmlFor="krSalaryKrwYearly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Korea offer pay (KRW per YEAR, before tax)</label>
                  <input id="krSalaryKrwYearly" name="krSalaryKrwYearly" type="number" min={0} step={100000} placeholder="Example: 35000000 — leave blank if no Korea offer" className={inputClass} />
                  {fieldError("krSalaryKrwYearly")}
                </div>
                <div>
                  <label htmlFor="krE7Type" className="text-sm font-medium text-slate-800 dark:text-slate-200">Which E-7 type is the job? Do not guess.</label>
                  <select id="krE7Type" name="krE7Type" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — needs a type check</option>
                    <option value="e7_1">E-7-1 Professional (floor KRW 31,120,000/year)</option>
                    <option value="e7_2">E-7-2 Semi-professional (floor KRW 25,890,000/year)</option>
                    <option value="e7_3">E-7-3 General skilled (floor KRW 25,890,000/year)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="krJobListed" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your exact job on Korea&apos;s E-7 job list?</label>
                  <select id="krJobListed" name="krJobListed" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — check official list, never guess</option>
                    <option value="yes">Yes, exact job is on the E-7 list</option>
                    <option value="no">No, not on the list</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="krDegreeRelated" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your degree related to this job?</label>
                  <select id="krDegreeRelated" name="krDegreeRelated" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know / no degree</option>
                    <option value="yes">Yes, related subject</option>
                    <option value="no">No, different subject</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="krDegreeStem" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your degree in science, engineering, tech or maths? (F-2-7 points)</label>
                  <select id="krDegreeStem" name="krDegreeStem" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — counts as other field</option>
                    <option value="yes">Yes, science/engineering/tech/maths</option>
                    <option value="no">No, other field</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="krRelatedExpYears" className="text-sm font-medium text-slate-800 dark:text-slate-200">Years of experience in the same field as the job</label>
                  <input id="krRelatedExpYears" name="krRelatedExpYears" type="number" min={0} max={60} placeholder="Example: 5" className={inputClass} />
                  {fieldError("krRelatedExpYears")}
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Rule: related master, or related bachelor + 1 year, or 5 years related experience.</p>
                </div>
                <div>
                  <label htmlFor="krTopik" className="text-sm font-medium text-slate-800 dark:text-slate-200">Korean level (TOPIK test)</label>
                  <select id="krTopik" name="krTopik" defaultValue="none" className={inputClass}>
                    <option value="none">None yet (0 F-2-7 points)</option>
                    <option value="1">TOPIK 1 (3 points)</option>
                    <option value="2">TOPIK 2 (5 points)</option>
                    <option value="3">TOPIK 3 (10 points)</option>
                    <option value="4">TOPIK 4 (15 points)</option>
                    <option value="5">TOPIK 5 (20 points)</option>
                    <option value="6">TOPIK 6 (20 points)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="krInKorea" className="text-sm font-medium text-slate-800 dark:text-slate-200">Are you in Korea now? (F-2-7 is a step-up inside Korea only)</label>
                  <select id="krInKorea" name="krInKorea" defaultValue="no" className={inputClass}>
                    <option value="no">No, outside Korea</option>
                    <option value="yes">Yes, in Korea now</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="krYearsInKorea" className="text-sm font-medium text-slate-800 dark:text-slate-200">Years you have lived in Korea (if in Korea)</label>
                  <input id="krYearsInKorea" name="krYearsInKorea" type="number" min={0} max={60} placeholder="Example: 3 — leave blank if outside Korea" className={inputClass} />
                  {fieldError("krYearsInKorea")}
                </div>
                <div>
                  <label htmlFor="krLastYearIncomeKrw" className="text-sm font-medium text-slate-800 dark:text-slate-200">Last-year income in Korea (KRW per YEAR, from tax paper)</label>
                  <input id="krLastYearIncomeKrw" name="krLastYearIncomeKrw" type="number" min={0} step={100000} placeholder="Example: 45000000 — leave blank if outside Korea" className={inputClass} />
                  {fieldError("krLastYearIncomeKrw")}
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">For F-2-7 points only. Use tax income paper, not contract salary.</p>
                </div>
              </div>
            ) : null}
            {targetRegionValue === "portugal" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Portugal questions</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  D1 work from <strong>€970/month</strong>, D3 highly qualified from{" "}
                  <strong>€1,666.17/month</strong> (amber, consulate check), D8 remote{" "}
                  <strong>€3,880/month</strong> from outside Portugal (2027).
                  Job-seeker visa is <strong>suspended</strong> — you cannot apply today.
                  Spouse generally waits 2 years on D1/D8; D3 has no wait.
                </p>
                <div>
                  <label htmlFor="ptSalaryEurMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Portugal offer salary (euros € per MONTH)</label>
                  <input id="ptSalaryEurMonthly" name="ptSalaryEurMonthly" type="number" min={0} step={1} placeholder="Example: 2500 — leave blank if no Portugal offer" className={inputClass} />
                  {fieldError("ptSalaryEurMonthly")}
                </div>
                <div>
                  <label htmlFor="ptContractMonths" className="text-sm font-medium text-slate-800 dark:text-slate-200">Contract length (months)</label>
                  <input id="ptContractMonths" name="ptContractMonths" type="number" min={0} max={600} placeholder="Example: 12 — D3 needs 6+, Tech Visa 12+" className={inputClass} />
                  {fieldError("ptContractMonths")}
                </div>
                <div>
                  <label htmlFor="ptTechVisaCertified" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is the employer Tech-Visa certified? Do not guess.</label>
                  <select id="ptTechVisaCertified" name="ptTechVisaCertified" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — Tech Visa cannot pass</option>
                    <option value="yes">Yes, IAPMEI certified</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ptRemoteWork" className="text-sm font-medium text-slate-800 dark:text-slate-200">Do you work remotely? (for D8)</label>
                  <select id="ptRemoteWork" name="ptRemoteWork" defaultValue="no" className={inputClass}>
                    <option value="no">No remote work</option>
                    <option value="yes">Yes, remote work</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ptRemoteIncomeEurMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Remote income (euros € per MONTH, average last 3 months)</label>
                  <input id="ptRemoteIncomeEurMonthly" name="ptRemoteIncomeEurMonthly" type="number" min={0} step={1} placeholder="Example: 4000 — D8 needs 3880 or more" className={inputClass} />
                  {fieldError("ptRemoteIncomeEurMonthly")}
                </div>
                <div>
                  <label htmlFor="ptRemoteForeign" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is the remote employer/clients outside Portugal?</label>
                  <select id="ptRemoteForeign" name="ptRemoteForeign" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know</option>
                    <option value="yes">Yes, outside Portugal</option>
                    <option value="no">No, inside Portugal</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ptFamilyCount" className="text-sm font-medium text-slate-800 dark:text-slate-200">Family members coming with you (spouse + children)</label>
                  <input id="ptFamilyCount" name="ptFamilyCount" type="number" min={0} max={20} placeholder="Example: 0, 1 for spouse" className={inputClass} />
                  {fieldError("ptFamilyCount")}
                </div>
                <div>
                  <label htmlFor="ptPortugueseLevel" className="text-sm font-medium text-slate-800 dark:text-slate-200">Portuguese level (PR needs A2 after 5 years)</label>
                  <select id="ptPortugueseLevel" name="ptPortugueseLevel" defaultValue="none" className={inputClass}>
                    <option value="none">None yet</option>
                    <option value="a1">A1 basic</option>
                    <option value="a2">A2 (PR level)</option>
                    <option value="b1_plus">B1 or higher</option>
                  </select>
                </div>
              </div>
            ) : null}
            {targetRegionValue === "japan" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Japan questions</p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Japan needs a <strong>Japanese job offer first</strong> — tick the
                  job-offer box above only for a Japan offer. <strong>HSP needs
                  70 points</strong> and salary <strong>¥3,000,000/year</strong> or
                  more. PR is 10 years normally, 3 years at 70 points, 1 year at
                  80 points. J-Find/J-Skip are info-only.
                </p>
                <div>
                  <label htmlFor="jpSalaryJpyYearly" className="text-sm font-medium text-slate-800 dark:text-slate-200">Japanese offer salary (yen ¥ per YEAR)</label>
                  <input id="jpSalaryJpyYearly" name="jpSalaryJpyYearly" type="number" min={0} step={100000} placeholder="Example: 6000000 — leave blank if no Japan offer" className={inputClass} />
                  {fieldError("jpSalaryJpyYearly")}
                </div>
                <div>
                  <label htmlFor="jpJobType" className="text-sm font-medium text-slate-800 dark:text-slate-200">Job type in Japan</label>
                  <select id="jpJobType" name="jpJobType" defaultValue="engineer" className={inputClass}>
                    <option value="engineer">Engineer / IT / specialist</option>
                    <option value="humanities">Humanities / office specialist</option>
                    <option value="international">International services (trade, PR, design)</option>
                    <option value="international_graduate">Graduate translator / interpreter / language teacher</option>
                    <option value="research">Research / university (info-only here)</option>
                    <option value="management">Business management (not scored)</option>
                    <option value="other">Other / simple work</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="jpDegreeRelated" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your degree subject related to this job?</label>
                  <select id="jpDegreeRelated" name="jpDegreeRelated" defaultValue="no" className={inputClass}>
                    <option value="yes">Yes, related subject</option>
                    <option value="no">No / no degree</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="jpRelatedExpYears" className="text-sm font-medium text-slate-800 dark:text-slate-200">Years of experience related to this job</label>
                  <input id="jpRelatedExpYears" name="jpRelatedExpYears" type="number" min={0} max={60} placeholder="Example: 5" className={inputClass} />
                  {fieldError("jpRelatedExpYears")}
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Related experience gives HSP points and can replace a related degree at 10 years.</p>
                </div>
                <div>
                  <label htmlFor="jpJlpt" className="text-sm font-medium text-slate-800 dark:text-slate-200">Japanese level (JLPT)</label>
                  <select id="jpJlpt" name="jpJlpt" defaultValue="none" className={inputClass}>
                    <option value="none">None yet</option>
                    <option value="n5_n3">N5–N3 (0 points)</option>
                    <option value="n2">N2 (+10 points)</option>
                    <option value="n1">N1 (+15 points)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="jpJapaneseDegree" className="text-sm font-medium text-slate-800 dark:text-slate-200">Degree from a Japanese university?</label>
                  <select id="jpJapaneseDegree" name="jpJapaneseDegree" defaultValue="no" className={inputClass}>
                    <option value="no">No</option>
                    <option value="yes">Yes (+10 points; N2 points then not added)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="jpListedUniversity" className="text-sm font-medium text-slate-800 dark:text-slate-200">Is your university on Japan&apos;s official listed-university list? Do not guess.</label>
                  <select id="jpListedUniversity" name="jpListedUniversity" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — counts as 0, check official list</option>
                    <option value="yes">Yes, exact university is listed (+10)</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="jpMba" className="text-sm font-medium text-slate-800 dark:text-slate-200">Do you have an MBA or MOT degree?</label>
                  <select id="jpMba" name="jpMba" defaultValue="no" className={inputClass}>
                    <option value="no">No</option>
                    <option value="yes">Yes (+5 points)</option>
                  </select>
                </div>
              </div>
            ) : null}
            {targetRegionValue === "sweden" ? (
              <div className="space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Sweden questions</p>
                <p className="-mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Both Sweden routes need a job offer in Sweden first — tick
                  &ldquo;I already have a job offer&rdquo; above only if it is a
                  Swedish offer. 2026 salary gate: <strong>SEK 34,470/month</strong>{" "}
                  (exempt jobs <strong>SEK 28,725/month</strong>); EU Blue Card{" "}
                  <strong>SEK 53,625/month</strong>. No degree or language test for
                  the ordinary work permit. Never pay anyone for a job offer.
                </p>
                <div>
                  <label htmlFor="seSalarySekMonthly" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Offered salary (SEK per month, before tax)
                  </label>
                  <input id="seSalarySekMonthly" name="seSalarySekMonthly" type="number" min={0} step={100}
                    placeholder="Example: 38000 — leave blank if you don't know / no offer yet" className={inputClass} />
                  {fieldError("seSalarySekMonthly")}
                </div>
                <div>
                  <label htmlFor="seContractMonths" className="text-sm font-medium text-slate-800 dark:text-slate-200">Contract length</label>
                  <select id="seContractMonths" name="seContractMonths" defaultValue="" className={inputClass}>
                    <option value="">Don&apos;t know / no offer yet</option>
                    <option value="3">Under 6 months</option>
                    <option value="6">6 to under 12 months</option>
                    <option value="12">1 to under 2 years</option>
                    <option value="24">2 years or more / permanent</option>
                  </select>
                  {fieldError("seContractMonths")}
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">EU Blue Card needs 6 months or more.</p>
                </div>
                <div>
                  <label htmlFor="seExemptOccupation" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Is your exact job on Sweden&apos;s exempt list (lower SEK 28,725 gate)? Do not guess.
                  </label>
                  <select id="seExemptOccupation" name="seExemptOccupation" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know — I will check the official list</option>
                    <option value="yes">Yes, my exact job/group is exempt</option>
                    <option value="no">No, it is not exempt</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Examples: some IT support, systems administrator, assistant nurse,
                    childcare, welder and electrician roles. Don&apos;t know means we
                    use the SEK 34,470 gate. Check{" "}
                    <a href="https://www.migrationsverket.se/en/word-explanations/salary-requirements-for-a-work-permit.html" target="_blank" rel="noopener noreferrer" className="tap-target inline-flex items-center font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">official salary rules ↗</a>.
                  </p>
                </div>
                <div>
                  <label htmlFor="seInsuranceUnion" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Has the employer arranged insurance and the union statement?
                  </label>
                  <select id="seInsuranceUnion" name="seInsuranceUnion" defaultValue="unknown" className={inputClass}>
                    <option value="unknown">Don&apos;t know yet</option>
                    <option value="yes">Yes, insurance + union comment arranged</option>
                    <option value="no">No, not arranged</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Employer must arrange health, life, injury and pension insurance,
                    and the trade union must get a chance to comment on terms.
                  </p>
                </div>
              </div>
            ) : null}

          </div>

          <div data-step-section="3" className={step === 3 ? "space-y-5" : "hidden"} aria-hidden={step !== 3}>
            <div>
              <label htmlFor="englishTest" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                English language test
              </label>
              <select
                id="englishTest"
                name="englishTest"
                required
                defaultValue="none"
                className={inputClass}
              >
                <option value="none">No test yet</option>
                <option value="ielts">IELTS</option>
                <option value="toefl">TOEFL</option>
              </select>
              {fieldError("englishTest")}
            </div>
            <div>
              <label htmlFor="testScore" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Your test score <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
              </label>
              <input
                id="testScore"
                name="testScore"
                type="number"
                min={0}
                max={120}
                step={0.5}
                placeholder="Example: 7.5 for IELTS or 100 for TOEFL"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Leave blank if you haven&apos;t taken a test yet. IELTS (English test, score 0–9) or TOEFL (English test, score 0–120). Enter your overall score.
              </p>
              {fieldError("testScore")}
            </div>
            <div>
              <label htmlFor="savingsUsd" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Money you have saved (in US dollars)
              </label>
              <input
                id="savingsUsd"
                name="savingsUsd"
                type="number"
                required
                min={0}
                step={100}
                placeholder="Example: 12000 (type 0 if none)"
                className={inputClass}
              />
              {fieldError("savingsUsd")}
            </div>
            <div>
            <fieldset id="goalGroup">
              <legend className="text-sm font-medium text-slate-800 dark:text-slate-200">What is your main goal?</legend>
              <div className="mt-3 flex flex-col gap-2">
                {(
                  [
                    { value: "work" as const, label: "Work Visa (move for a job)" },
                    { value: "study" as const, label: "Student Visa (study abroad)" },
                    { value: "pr" as const, label: "Stay Long-Term (Permanent Residency / PR)" },
                  ] as const
                ).map((g) => (
                  <label
                    key={g.value}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200 has-[:checked]:border-accent dark:has-[:checked]:border-indigo-500 has-[:checked]:bg-[var(--accent-soft)] transition-colors"
                  >
                    <input
                      type="radio"
                      name="goal"
                      value={g.value}
                      defaultChecked={false}
                      required
                      className="h-4 w-4 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-accent focus:ring-accent"
                    />
                    {g.label}
                  </label>
                ))}
              </div>
              {fieldError("goal")}
            </fieldset>
            </div>
          </div>
        </div>

        {error ? (
          <div data-testid="form-error" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3" role="alert">
            <p className="flex-1 text-sm text-rose-700 dark:text-rose-300">{error}</p>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                submitByButtonRef.current = true;
                (document.getElementById("visa-form") as HTMLFormElement | null)?.requestSubmit();
              }}
              className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              Try again
            </button>
          </div>
        ) : null}

        <p className="text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
          Free. No card. We save your answers to make your result. Do not type
          passport or bank numbers.
        </p>

        <div data-testid="form-actions" className="sticky bottom-0 z-20 -mx-4 border-t border-slate-200 bg-white/95 px-4 pt-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:-mx-6 sm:px-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
          <Link
            href="/"
            className="tap-target order-3 inline-flex items-center justify-center text-center text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 sm:order-1 sm:text-left transition-colors"
          >
            ← Home
          </Link>
          <div className="order-1 flex w-full gap-2 sm:order-2 sm:w-auto sm:justify-end">
            {(guided ? questionIdx > 0 : step > 1) ? (
              <button
                type="button"
                onClick={back}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors sm:flex-none"
              >
                Back
              </button>
            ) : null}
            {guided && !(NO_DONT_KNOW_FIELDS as readonly string[]).includes(currentQuestionId) ? (<button type="button" onClick={dontKnow} className="inline-flex h-11 flex-1 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 px-4 text-sm font-medium sm:flex-none">I don't know</button>) : null}
            {(guided ? questionIdx < questionTotal - 1 : step < 3) ? (
              <button
                type="button"
                onClick={next}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-white shadow-soft hover:bg-indigo-600 sm:flex-none transition-colors"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                onClick={() => {
                  submitByButtonRef.current = true;
                }}
                disabled={submitting}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-white shadow-soft hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none transition-colors"
              >
                {submitting ? "Checking…" : "Check My Chances"}
              </button>
            )}
          </div>
        </div>
      </form>
    </main>
  );
}
