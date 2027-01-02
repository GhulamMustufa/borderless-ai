/**
 * Guided-form helpers (P1 round 3): per-question validation, browser draft
 * save/restore, and QuickStart answer hand-off. Pure functions so the gold
 * tests can prove empty answers cannot advance and drafts round-trip.
 */

export const FORM_DRAFT_KEY = "borderless-form-draft-v1";
/** Draft answers live in this browser only, for at most 7 days. */
export const FORM_DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
/** QuickStart answers hand off via session storage, never the URL. */
export const QUICK_START_HANDOFF_KEY = "borderless-quick-start-handoff-v1";

/** Needed questions: "I don't know" would only clear them and bounce. */
export const NO_DONT_KNOW_FIELDS = [
  "nationality", "targetRegion", "age", "education", "yearsExperience",
  "fieldOfWork", "savingsUsd", "goalGroup", "goal",
] as const;

export type FormValues = Record<string, string | boolean>;
export type FormDraft = {
  values: FormValues;
  step: number;
  questionIdx: number;
  guided: boolean;
};
export type QuestionError = { field: string; message: string };

const text = (v: FormValues, id: string) =>
  typeof v[id] === "string" ? (v[id] as string).trim() : "";

/** Optional numeric questions: blank is fine, a filled bad number is not. */
const OPTIONAL_NUMERIC = new Set([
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
]);
const YEAR_FIELDS = new Set(["graduationYear", "ieGraduationYear", "esGraduationYear"]);
/** Counts/months must be whole numbers (1.5 family members is junk). */
const INTEGER_FIELDS = new Set([
  "esFamilyCount", "ptFamilyCount", "esContractMonths", "seContractMonths",
  "ptContractMonths", "esRemoteMonths",
]);

/**
 * Check only the question on screen. Empty needed answer = stay with one
 * easy error. Returns null when the user may move to the next question.
 */
export function validateCurrentQuestion(
  id: string,
  values: FormValues,
): QuestionError | null {
  switch (id) {
    case "nationality":
      return text(values, id) ? null : { field: id, message: "Please choose your nationality." };
    case "targetRegion":
      return text(values, id) ? null : { field: id, message: "Please pick where you want to move." };
    case "age": {
      const raw = text(values, id);
      const n = Number(raw);
      return raw && Number.isInteger(n) && n >= 18 && n <= 80
        ? null
        : { field: id, message: "Please enter your age, between 18 and 80." };
    }
    case "education":
      return text(values, id) ? null : { field: id, message: "Please choose your education level." };
    case "yearsExperience": {
      const raw = text(values, id);
      const n = Number(raw);
      return raw && Number.isFinite(n) && n >= 0 && n <= 60
        ? null
        : { field: id, message: "Please enter work experience between 0 and 60 years. Type 0 if none." };
    }
    case "fieldOfWork":
      return text(values, id) ? null : { field: id, message: "Please choose your kind of work." };
    case "englishTest":
      return text(values, id) ? null : { field: id, message: "Please pick an English test option." };
    case "savingsUsd": {
      const raw = text(values, id);
      const n = Number(raw);
      return raw && Number.isFinite(n) && n >= 0
        ? null
        : { field: id, message: "Please enter your savings in US dollars. Type 0 if none." };
    }
    case "goalGroup":
    case "goal":
      return text(values, "goal")
        ? null
        : { field: "goal", message: "Please choose your main goal." };
    case "testScore": {
      const raw = text(values, id);
      if (!raw) return null;
      const n = Number(raw);
      const test = text(values, "englishTest");
      if (test === "ielts" && (!Number.isFinite(n) || n < 0 || n > 9))
        return { field: id, message: "Please enter an IELTS score between 0 and 9." };
      if (test === "toefl" && (!Number.isFinite(n) || n < 0 || n > 120))
        return { field: id, message: "Please enter a TOEFL score between 0 and 120." };
      return Number.isFinite(n) && n >= 0
        ? null
        : { field: id, message: "Please enter your test score, or leave it blank." };
    }
    default: {
      if (!OPTIONAL_NUMERIC.has(id)) return null;
      const raw = text(values, id);
      if (!raw) return null;
      const n = Number(raw);
      if (INTEGER_FIELDS.has(id)) {
        return Number.isInteger(n) && n >= 0
          ? null
          : { field: id, message: "Please enter a whole number, or leave it blank if you don't know." };
      }
      if (YEAR_FIELDS.has(id)) {
        return Number.isInteger(n) && n >= 1950 && n <= new Date().getFullYear()
          ? null
          : { field: id, message: "Please enter the year you finished your highest degree, for example 2024." };
      }
      return Number.isFinite(n) && n >= 0
        ? null
        : { field: id, message: "Please enter a number, or leave it blank if you don't know." };
    }
  }
}

export function serializeFormDraft(draft: FormDraft, now: number = Date.now()): string {
  return JSON.stringify({ ...draft, savedAt: now });
}

export function parseFormDraft(raw: string | null, now: number = Date.now()): FormDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<FormDraft> & { savedAt?: unknown };
    // Expired or undated (old) drafts are dropped, never restored forever.
    if (typeof d.savedAt !== "number" || now - d.savedAt > FORM_DRAFT_MAX_AGE_MS || d.savedAt > now)
      return null;
    if (!d || typeof d !== "object" || !d.values || typeof d.values !== "object" || Array.isArray(d.values))
      return null;
    const values: FormValues = {};
    for (const [k, v] of Object.entries(d.values)) {
      if (typeof v === "string" || typeof v === "boolean") values[k] = v;
    }
    return {
      values,
      // Integer step, clamped 1-3: step 2.5 would hide every section.
      step: typeof d.step === "number" && Number.isFinite(d.step)
        ? Math.min(3, Math.max(1, Math.floor(d.step))) : 1,
      // Clamp: a corrupt/huge index must never restore to a blank question.
      // The form also clamps to the real last question once fields mount.
      questionIdx: typeof d.questionIdx === "number" && Number.isFinite(d.questionIdx) && d.questionIdx >= 0
        ? Math.min(Math.floor(d.questionIdx), 50) : 0,
      guided: d.guided !== false,
    };
  } catch {
    return null;
  }
}

const EDUCATIONS = new Set(["high_school", "bachelor", "master", "phd"]);

/** QuickStart hand-off: only known-good values may prefill the form.
 * Answers travel in session storage, so they never appear in the page
 * address (and therefore never in analytics page URLs). */
export function serializeQuickStartHandoff(answers: {
  education: string; years: number; hasJobOffer: boolean;
}): string {
  return JSON.stringify(answers);
}

export function parseQuickStartHandoff(raw: string | null): FormValues {
  const out: FormValues = {};
  if (!raw) return out;
  try {
    const a = JSON.parse(raw) as Record<string, unknown>;
    if (typeof a.education === "string" && EDUCATIONS.has(a.education))
      out.education = a.education;
    // Integer decimal only: 6 or "6" pass; hex ("0x10"), fractions,
    // exponents and padded strings are junk and prefill nothing.
    const years = typeof a.years === "number" ? a.years
      : typeof a.years === "string" && /^(0|[1-9]\d*)$/.test(a.years) ? Number(a.years)
      : NaN;
    if (Number.isInteger(years) && years >= 0 && years <= 60)
      out.yearsExperience = String(years);
    if (typeof a.hasJobOffer === "boolean") out.hasJobOffer = a.hasJobOffer;
  } catch { /* junk hand-off prefills nothing */ }
  return out;
}
