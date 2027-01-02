import type { VisaProfile, NormalizedProfile, CEFRLevel, EnglishTest } from "./types";
import { deriveNetherlands } from "./netherlands";
import { deriveNewZealand } from "./new-zealand";
import { deriveIreland } from "./ireland";
import { deriveSweden } from "./sweden";
import { deriveUae } from "./uae";
import { deriveSpain } from "./spain";
import { deriveJapan } from "./japan";
import { deriveSingapore } from "./singapore";
import { deriveMalaysia } from "./malaysia";
import { deriveSouthKorea } from "./south-korea";
import { derivePortugal } from "./portugal";

function normalizeOccupation(raw: string): string {
  const s = raw.toLowerCase().trim();
  if (/\b(backend|frontend|full.?stack|software|web\s*dev|developer|programmer|coder)\b/.test(s)) return "Software Engineer";
  if (/\b(data\s*sci|ml|machine\s*learn|ai\b|deep\s*learn)\b/.test(s)) return "Data Scientist / ML Engineer";
  if (/\b(nurs|rn\b|registered\s*nurse)\b/.test(s)) return "Registered Nurse";
  if (/\b(doctor|physician|mbbs|md\b|gp\b|surgeon)\b/.test(s)) return "Medical Doctor";
  if (/\b(account|cpa\b|chartered\s*acc)\b/.test(s)) return "Accountant / CPA";
  if (/\b(teacher|tutor|educator|lecturer)\b/.test(s)) return "Teacher / Educator";
  if (/\b(cyber|infosec|security\s*eng)\b/.test(s)) return "Cybersecurity Engineer";
  if (/\b(civil|structural|mechanical|electrical\s*eng)\b/.test(s)) return "Engineer";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function normalizeLanguageScore(test: EnglishTest, score: number | null): CEFRLevel {
  if (test === "none" || score === null) return "none";
  
  if (test === "ielts") {
    if (score >= 8.0) return "C2";
    if (score >= 7.0) return "C1";
    if (score >= 5.5) return "B2";
    if (score >= 4.0) return "B1";
    if (score >= 3.0) return "A2";
    return "A1";
  }

  if (test === "toefl") {
    if (score >= 114) return "C2";
    if (score >= 95) return "C1";
    if (score >= 72) return "B2";
    if (score >= 42) return "B1";
    return "A2";
  }

  return "none";
}

// Word boundaries matter: "Retail" contains "ai" but is not skilled tech,
// and "Sciences & Research" (a form option) is skilled science work.
function checkSTEM(occupation: string): boolean {
  return /\b(engineer\w*|developer\w*|software|data|cyber\w*|ai|ml|architect\w*|technician\w*|science\w*|scientific|research\w*|technology|tech)\b/i.test(occupation);
}

function checkHealthcare(occupation: string): boolean {
  return /\b(nurse\w*|doctor\w*|physician\w*|surgeon\w*|pharmac\w*|medical|healthcare)\b/i.test(occupation);
}

/**
 * Raw-score English gate for "IELTS 6.0+ or TOEFL 72+" hard rules.
 * CEFR B2 starts at IELTS 5.5, so a CEFR check would wrongly pass 5.5.
 */
function englishMeetsIelts6Toefl72(profile: VisaProfile): boolean {
  if (profile.testScore === null) return false;
  if (profile.englishTest === "ielts") return profile.testScore >= 6.0;
  if (profile.englishTest === "toefl") return profile.testScore >= 72;
  return false;
}

export function normalizeProfile(profile: VisaProfile): NormalizedProfile {
  const canonicalOccupation = normalizeOccupation(profile.fieldOfWork);
  
  return {
    original: profile,
    canonicalOccupation,
    languageLevelCEFR: normalizeLanguageScore(profile.englishTest, profile.testScore),
    englishMeetsIelts6Toefl72: englishMeetsIelts6Toefl72(profile),
    isSTEM: checkSTEM(canonicalOccupation),
    isHealthcare: checkHealthcare(canonicalOccupation),
    hasJobOffer: Boolean(profile.hasJobOffer),
    ...deriveNetherlands(profile),
    ...deriveNewZealand(profile),
    ...deriveIreland(profile),
    ...deriveSweden(profile),
    ...deriveUae(profile),
    ...deriveSpain(profile),
    ...deriveJapan(profile),
    ...deriveSingapore(profile),
    ...deriveMalaysia(profile),
    ...deriveSouthKorea(profile),
    ...derivePortugal(profile),
  };
}
