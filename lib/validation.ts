import { z } from "zod";
import type { Evidence, DataFreshness, CitationValidationResult, ConflictDetectionResult, Citation, EnglishTest } from "./types";

const REGIONS = [
  "canada",
  "uk",
  "australia-new-zealand",
  "germany-nordics",
  "netherlands",
  "new-zealand",
  "ireland",
  "sweden",
  "uae",
  "spain",
  "japan",
  "singapore",
  "malaysia",
  "south-korea",
  "portugal",
  "southern-europe",
  "middle-east",
  "usa",
  "sg-my",
  "jp-kr",
  "easy-entry",
  "latam",
  "eastern-europe",
  "greater-china",
  "africa",
] as const;
const EDUCATION = ["high_school", "bachelor", "master", "phd"] as const;
const ENGLISH = ["none", "ielts", "toefl"] as const;
const GOALS = ["work", "study", "pr"] as const;

export const profileSchema = z
  .object({
    nationality: z
      .string()
      .trim()
      .min(1, "nationality is required")
      .max(60, "nationality too long")
      .regex(/^[a-zA-Z\u00C0-\u024F\s'\-.]+$/, "Invalid characters in nationality"),
    targetRegion: z.enum(REGIONS),
    age: z.coerce.number().int().min(18).max(80),
    education: z.enum(EDUCATION),
    yearsExperience: z.coerce.number().int().min(0).max(60),
    fieldOfWork: z
      .string()
      .trim()
      .min(1, "fieldOfWork is required")
      .max(60, "fieldOfWork too long")
      .regex(/^[a-zA-Z0-9\s,.\-&/]+$/, "Invalid characters in field of work"),
    englishTest: z.enum(ENGLISH),
    testScore: z.coerce.number().nullable().optional(),
    savingsUsd: z.coerce.number().min(0).max(50_000_000),
    goal: z.enum(GOALS),
    hasJobOffer: z.boolean().optional(),
    nlSalaryEurMonthly: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
    nlRecognisedSponsor: z.enum(["yes", "no", "unknown"]).optional(),
    graduationYear: z.coerce.number().int().min(1950).max(2100).nullable().optional(),
    graduationPlace: z
      .enum(["netherlands", "foreign_top200", "erasmus_mundus", "other"])
      .optional(),
    degreeEnglishTaught: z.boolean().optional(),
    nzAccreditedOffer: z.enum(["yes", "no", "unknown"]).optional(),
    nzPayNzdHourly: z.coerce.number().min(0).max(100000).nullable().optional(),
    nzSkilledWorkYears: z.coerce.number().min(0).max(60).nullable().optional(),
    nzQualificationPlace: z.enum(["new_zealand", "overseas"]).optional(),
    nzIqaStatus: z.enum(["done", "exempt", "not_yet", "unknown"]).optional(),
    nzRegistration: z.boolean().optional(),
    nzGreenListTier1: z.enum(["yes", "no", "unknown"]).optional(),
    ieSalaryEurYearly: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
    ieCriticalSkillsListed: z.enum(["yes", "no", "unknown"]).optional(),
    ieDegreeRelated: z.enum(["yes", "no"]).optional(),
    ieGraduationYear: z.coerce.number().int().min(1950).max(2100).nullable().optional(),
    ieGraduationPlace: z.enum(["ireland", "other"]).optional(),
    ieContractLength: z.enum(["2_plus", "1_to_2", "under_1", "unknown"]).optional(),
    ieCareAgriRole: z.enum(["yes", "no", "unknown"]).optional(),
    seSalarySekMonthly: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
    seContractMonths: z.coerce.number().int().min(0).max(600).nullable().optional(),
    seExemptOccupation: z.enum(["yes", "no", "unknown"]).optional(),
    seInsuranceUnion: z.enum(["yes", "no", "unknown"]).optional(),
    aeSalaryAedMonthly: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
    aeMohreLevel: z.enum(["1", "2", "3", "4_5", "unknown"]).optional(),
    aeAlreadyInUae: z.enum(["yes", "no"]).optional(),
    esSalaryEurYearly: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
    esContractMonths: z.coerce.number().int().min(0).max(600).nullable().optional(),
    esGraduationYear: z.coerce.number().int().min(1950).max(2026).nullable().optional(),
    esHardToFillListed: z.enum(["yes", "no", "unknown"]).optional(),
    esRemoteWork: z.enum(["yes", "no"]).optional(),
    esRemoteIncomeEurMonthly: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
    esRemoteMonths: z.coerce.number().int().min(0).max(600).nullable().optional(),
    esSpanishClientsShare: z.enum(["none", "up_to_20", "over_20"]).optional(),
    esFamilyCount: z.coerce.number().int().min(0).max(20).nullable().optional(),
    jpSalaryJpyYearly: z.coerce.number().min(0).max(1_000_000_000).nullable().optional(),
    jpJobType: z.enum(["engineer", "humanities", "international", "international_graduate", "research", "management", "other"]).optional(),
    jpDegreeRelated: z.enum(["yes", "no"]).optional(),
    jpRelatedExpYears: z.coerce.number().min(0).max(60).nullable().optional(),
    jpJlpt: z.enum(["none", "n5_n3", "n2", "n1"]).optional(),
    jpJapaneseDegree: z.enum(["yes", "no"]).optional(),
    jpListedUniversity: z.enum(["yes", "no", "unknown"]).optional(),
    jpMba: z.enum(["yes", "no"]).optional(),
    sgSalarySgdMonthly: z.coerce.number().min(0).max(1000000).nullable().optional(),
    sgFinancialSector: z.enum(["yes", "no", "unknown"]).optional(),
    sgDegreeTier: z.enum(["top_tier", "other_degree", "none", "unknown"]).optional(),
    sgShortageOccupation: z.enum(["yes", "no", "unknown"]).optional(),
    mySalaryRmMonthly: z.coerce.number().min(0).max(10000000).nullable().optional(),
    myManufacturing: z.enum(["yes", "no", "unknown"]).optional(),
    myQualification: z.enum(["degree", "diploma", "certificate", "none", "unknown"]).optional(),
    myRemoteIncomeUsdYearly: z.coerce.number().min(0).max(10000000).nullable().optional(),
    myRemoteTech: z.enum(["tech", "non_tech", "unknown"]).optional(),
    myForeignEmployer: z.enum(["yes", "no", "unknown"]).optional(),
    myRemoteContract3Months: z.enum(["yes", "no", "unknown"]).optional(),
    myEpYears: z.coerce.number().min(0).max(60).nullable().optional(),
    myTax2Years: z.enum(["yes", "no", "unknown"]).optional(),
    krSalaryKrwYearly: z.coerce.number().min(0).max(10000000000).nullable().optional(),
    krE7Type: z.enum(["e7_1", "e7_2", "e7_3", "unknown"]).optional(),
    krJobListed: z.enum(["yes", "no", "unknown"]).optional(),
    krDegreeRelated: z.enum(["yes", "no", "unknown"]).optional(),
    krDegreeStem: z.enum(["yes", "no", "unknown"]).optional(),
    krRelatedExpYears: z.coerce.number().min(0).max(60).nullable().optional(),
    krTopik: z.enum(["none", "1", "2", "3", "4", "5", "6"]).optional(),
    krInKorea: z.enum(["yes", "no"]).optional(),
    krYearsInKorea: z.coerce.number().min(0).max(60).nullable().optional(),
    krLastYearIncomeKrw: z.coerce.number().min(0).max(10000000000).nullable().optional(),
    ptSalaryEurMonthly: z.coerce.number().min(0).max(1000000).nullable().optional(),
    ptContractMonths: z.coerce.number().int().min(0).max(600).nullable().optional(),
    ptTechVisaCertified: z.enum(["yes", "no", "unknown"]).optional(),
    ptRemoteWork: z.enum(["yes", "no"]).optional(),
    ptRemoteIncomeEurMonthly: z.coerce.number().min(0).max(1000000).nullable().optional(),
    ptRemoteForeign: z.enum(["yes", "no", "unknown"]).optional(),
    ptFamilyCount: z.coerce.number().int().min(0).max(20).nullable().optional(),
    ptPortugueseLevel: z.enum(["none", "a1", "a2", "b1_plus"]).optional(),
    submissionKey: z.string().max(64).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.testScore == null || val.englishTest === "none") return;
    if (!Number.isFinite(val.testScore)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["testScore"],
        message: "Test score must be a valid number",
      });
      return;
    }
    if (val.englishTest === "ielts" && (val.testScore < 0 || val.testScore > 9)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["testScore"],
        message: "IELTS band score must be between 0 and 9",
      });
    }
    if (val.englishTest === "toefl" && (val.testScore < 0 || val.testScore > 120)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["testScore"],
        message: "TOEFL total score must be between 0 and 120",
      });
    }
  });

export function parseOptionalTestScore(
  englishTest: EnglishTest,
  raw: unknown,
): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  if (englishTest === "none") return null;
  if (englishTest === "ielts") return Math.min(9, Math.max(0, n));
  return Math.min(120, Math.max(0, n));
}

export function evaluateFreshness(evidence: Evidence): DataFreshness {
  const now = new Date();
  
  if (evidence.effective_until) {
    const expiration = new Date(evidence.effective_until);
    if (now > expiration) {
      return "EXPIRED";
    }
  }

  // If we retrieved it more than 180 days ago and it has no explicit expiration, flag it as stale
  const retrieved = new Date(evidence.retrieved_at);
  const msIn180Days = 180 * 24 * 60 * 60 * 1000;
  
  if (now.getTime() - retrieved.getTime() > msIn180Days) {
    return "STALE";
  }

  return "VERIFIED";
}

export function detectConflicts(evidenceList: Evidence[]): ConflictDetectionResult[] {
  const results: ConflictDetectionResult[] = [];
  
  // Group by claim type
  const groups: Record<string, Evidence[]> = {};
  for (const e of evidenceList) {
    const key = `${e.claim_type}-${e.country}-${e.pathway || "general"}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  }

  for (const key in groups) {
    const group = groups[key];
    if (group.length <= 1) continue;

    // Check if the contents (or hashes) differ significantly between items of the same claim.
    // In a real system, you'd extract the exact numeric value (e.g. $10,000 vs $12,000).
    // Here we just check if content_hash differs across the group.
    const firstHash = group[0].content_hash;
    const hasConflict = group.some(e => e.content_hash !== firstHash);
    
    if (hasConflict) {
      // User preference: Do not throw an error. Resolve by preferring the highest authority tier (lowest number),
      // then by freshness (most recently retrieved).
      const sorted = [...group].sort((a, b) => {
        if (a.authority_tier !== b.authority_tier) {
          return a.authority_tier - b.authority_tier;
        }
        return new Date(b.retrieved_at).getTime() - new Date(a.retrieved_at).getTime();
      });

      results.push({
        hasConflict: true,
        conflictingClaims: group,
        resolvedEvidence: sorted[0],
        message: `Conflict detected for ${key}. Resolved by trusting Tier ${sorted[0].authority_tier} source over others.`
      });
    }
  }

  return results;
}

export function validateCitations(llmCitations: Citation[], providedEvidence: Evidence[]): CitationValidationResult {
  const errors: string[] = [];

  for (const citation of llmCitations) {
    // Look for a matching URL in the evidence provided to the LLM
    const matchedEvidence = providedEvidence.find(
      e => e.source_url.toLowerCase() === citation.url.toLowerCase() || 
           e.source_title.toLowerCase().includes(citation.title.toLowerCase())
    );

    if (!matchedEvidence) {
      errors.push(`Citation mismatch: The LLM cited '${citation.title}' (${citation.url}) which was NOT in the provided evidence. Potential hallucination.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
