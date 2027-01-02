export type Education = "high_school" | "bachelor" | "master" | "phd";

export type TargetRegion =
  | "canada"
  | "uk"
  | "australia-new-zealand"
  | "germany-nordics"
  | "netherlands"
  | "new-zealand"
  | "ireland"
  | "sweden"
  | "uae"
  | "spain"
  | "japan"
  | "singapore"
  | "malaysia"
  | "south-korea"
  | "portugal"
  | "southern-europe"
  | "middle-east"
  | "usa"
  | "sg-my"
  | "jp-kr"
  | "easy-entry"
  | "latam"
  | "eastern-europe"
  | "greater-china"
  | "africa";

export type EnglishTest = "none" | "ielts" | "toefl";
export type Goal = "work" | "study" | "pr";

export type VisaProfile = {
  nationality: string;
  targetRegion: TargetRegion;
  age: number;
  education: Education;
  yearsExperience: number;
  fieldOfWork: string;
  englishTest: EnglishTest;
  testScore: number | null;
  savingsUsd: number;
  goal: Goal;
  hasJobOffer?: boolean;
  // Netherlands-only answers (asked only when Netherlands is selected).
  nlSalaryEurMonthly?: number | null;
  nlRecognisedSponsor?: "yes" | "no" | "unknown";
  graduationYear?: number | null;
  graduationPlace?: "netherlands" | "foreign_top200" | "erasmus_mundus" | "other";
  degreeEnglishTaught?: boolean;
  // New Zealand-only answers (asked only when New Zealand is selected).
  nzAccreditedOffer?: "yes" | "no" | "unknown";
  nzPayNzdHourly?: number | null;
  nzSkilledWorkYears?: number | null;
  nzQualificationPlace?: "new_zealand" | "overseas";
  nzIqaStatus?: "done" | "exempt" | "not_yet" | "unknown";
  nzRegistration?: boolean;
  nzGreenListTier1?: "yes" | "no" | "unknown";
  // Ireland-only answers (asked only when Ireland is selected).
  ieSalaryEurYearly?: number | null;
  ieCriticalSkillsListed?: "yes" | "no" | "unknown";
  ieDegreeRelated?: "yes" | "no";
  ieGraduationYear?: number | null;
  ieGraduationPlace?: "ireland" | "other";
  ieContractLength?: "2_plus" | "1_to_2" | "under_1" | "unknown";
  ieCareAgriRole?: "yes" | "no" | "unknown";
  // Sweden-only answers (asked only when Sweden is selected).
  seSalarySekMonthly?: number | null;
  seContractMonths?: number | null;
  seExemptOccupation?: "yes" | "no" | "unknown";
  seInsuranceUnion?: "yes" | "no" | "unknown";
  // UAE-only answers (asked only when UAE is selected).
  aeSalaryAedMonthly?: number | null;
  aeMohreLevel?: "1" | "2" | "3" | "4_5" | "unknown";
  aeAlreadyInUae?: "yes" | "no";
  // Spain-only answers.
  esSalaryEurYearly?: number | null;
  esContractMonths?: number | null;
  esGraduationYear?: number | null;
  esHardToFillListed?: "yes" | "no" | "unknown";
  esRemoteWork?: "yes" | "no";
  esRemoteIncomeEurMonthly?: number | null;
  esRemoteMonths?: number | null;
  esSpanishClientsShare?: "none" | "up_to_20" | "over_20";
  esFamilyCount?: number | null;
  // Japan-only answers.
  jpSalaryJpyYearly?: number | null;
  jpJobType?: "engineer" | "humanities" | "international" | "international_graduate" | "research" | "management" | "other";
  jpDegreeRelated?: "yes" | "no";
  jpRelatedExpYears?: number | null;
  jpJlpt?: "none" | "n5_n3" | "n2" | "n1";
  jpJapaneseDegree?: "yes" | "no";
  jpListedUniversity?: "yes" | "no" | "unknown";
  jpMba?: "yes" | "no";
  // Singapore-only answers.
  sgSalarySgdMonthly?: number | null;
  sgFinancialSector?: "yes" | "no" | "unknown";
  sgDegreeTier?: "top_tier" | "other_degree" | "none" | "unknown";
  sgShortageOccupation?: "yes" | "no" | "unknown";
  // Malaysia-only answers.
  mySalaryRmMonthly?: number | null;
  myManufacturing?: "yes" | "no" | "unknown";
  myQualification?: "degree" | "diploma" | "certificate" | "none" | "unknown";
  myRemoteIncomeUsdYearly?: number | null;
  myRemoteTech?: "tech" | "non_tech" | "unknown";
  myForeignEmployer?: "yes" | "no" | "unknown";
  myRemoteContract3Months?: "yes" | "no" | "unknown";
  myEpYears?: number | null;
  myTax2Years?: "yes" | "no" | "unknown";
  // South Korea-only answers.
  krSalaryKrwYearly?: number | null;
  krE7Type?: "e7_1" | "e7_2" | "e7_3" | "unknown";
  krJobListed?: "yes" | "no" | "unknown";
  krDegreeRelated?: "yes" | "no" | "unknown";
  krDegreeStem?: "yes" | "no" | "unknown";
  krRelatedExpYears?: number | null;
  krTopik?: "none" | "1" | "2" | "3" | "4" | "5" | "6";
  krInKorea?: "yes" | "no";
  krYearsInKorea?: number | null;
  krLastYearIncomeKrw?: number | null;
  // Portugal-only answers.
  ptSalaryEurMonthly?: number | null;
  ptContractMonths?: number | null;
  ptTechVisaCertified?: "yes" | "no" | "unknown";
  ptRemoteWork?: "yes" | "no";
  ptRemoteIncomeEurMonthly?: number | null;
  ptRemoteForeign?: "yes" | "no" | "unknown";
  ptFamilyCount?: number | null;
  ptPortugueseLevel?: "none" | "a1" | "a2" | "b1_plus";
};

export type CEFRLevel = "none" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type NormalizedProfile = {
  original: VisaProfile;
  canonicalOccupation: string;
  languageLevelCEFR: CEFRLevel;
  // Raw-score gate: IELTS >= 6.0 or TOEFL >= 72 (CEFR B2 starts at IELTS 5.5).
  englishMeetsIelts6Toefl72?: boolean;
  isSTEM: boolean;
  isHealthcare: boolean;
  hasJobOffer?: boolean;
  // Derived Netherlands fixed-rules flags (lib/netherlands.ts).
  nlSalaryThreshold?: number;
  nlSalaryKnown?: boolean;
  nlSalaryMeetsThreshold?: boolean;
  nlSponsorOk?: boolean;
  nlOrientationDegreeOk?: boolean;
  nlOrientationWithin3Years?: boolean;
  nlOrientationEnglishOk?: boolean;
  nlOrientationEligible?: boolean;
  nlReducedEligible?: boolean;
  // Derived New Zealand fixed-rules flags (lib/new-zealand.ts).
  nzAgeOk?: boolean;
  nzEnglishOk?: boolean;
  nzOfferOk?: boolean;
  nzPayKnown?: boolean;
  nzPayMeetsThreshold?: boolean;
  nzQualificationPoints?: number;
  nzIncomePoints?: number;
  nzWorkTopUpPoints?: number;
  nzSmcPoints?: number;
  nzSmcPointsOk?: boolean;
  nzSmcPointsGap?: number;
  nzAewvSkillOk?: boolean;
  nzGreenListOk?: boolean;
  // Derived Ireland fixed-rules flags (lib/ireland.ts).
  ieOfferOk?: boolean;
  ieSalaryKnown?: boolean;
  ieContract2Plus?: boolean;
  ieRecentGrad?: boolean;
  ieIrishRecentGrad?: boolean;
  ieCsepThreshold?: number;
  ieCsepOk?: boolean;
  ieCsepNeedsListCheck?: boolean;
  ieCsepSalaryGap?: number;
  ieGepThreshold?: number;
  ieGepOk?: boolean;
  ieGepSalaryGap?: number;
  // Derived Sweden fixed-rules flags (lib/sweden.ts).
  seOfferOk?: boolean;
  seSalaryKnown?: boolean;
  seExemptNeedsCheck?: boolean;
  seWorkPermitThresholdSek?: number;
  seWorkSalaryOk?: boolean;
  seWorkPermitGapSek?: number;
  seInsuranceUnionOk?: boolean;
  seWorkPermitOk?: boolean;
  seBlueCardThresholdSek?: number;
  seBlueSalaryOk?: boolean;
  seBlueCardGapSek?: number;
  seBlueContractOk?: boolean;
  seBlueQualOk?: boolean;
  seBlueCardOk?: boolean;
  // Derived UAE fixed-rules flags (lib/uae.ts).
  aeOfferOk?: boolean; aeSalaryKnown?: boolean; aeDegreeOk?: boolean;
  aeLevelGreenOk?: boolean; aeLevelGoldenOk?: boolean; aeLevelNeedsCheck?: boolean;
  aeStandardOk?: boolean; aeGreenOk?: boolean; aeGreenGapAed?: number;
  aeGoldenOk?: boolean; aeGoldenGapAed?: number;
  aeFamilySalaryOk?: boolean; aePrGoalWeakFit?: boolean;
  esOfferOk?: boolean; esSalaryKnown?: boolean; esReducedOk?: boolean;
  esBlueThresholdEur?: number; esBlueSalaryOk?: boolean; esBlueGapEur?: number;
  esBlueContractOk?: boolean; esBlueQualOk?: boolean; esBlueOk?: boolean;
  esRemoteOk?: boolean; esTeleThresholdEur?: number; esTeleIncomeOk?: boolean;
  esTeleGapEur?: number; esTeleMonthsOk?: boolean; esTeleQualOk?: boolean;
  esTeleClientsOk?: boolean; esTeleOk?: boolean;
  jpOfferOk?: boolean; jpSalaryKnown?: boolean; jpSalaryFloorOk?: boolean;
  jpSalaryGapJpy?: number; jpJobTypeOk?: boolean; jpQualOk?: boolean;
  jpEngineerOk?: boolean; jpDegreePoints?: number; jpExpPoints?: number;
  jpAgePoints?: number; jpSalaryPoints?: number; jpJlptPoints?: number;
  jpJapaneseDegreePoints?: number; jpListedPoints?: number;
  jpHspPoints?: number; jpHspGap70?: number; jpHspGap80?: number;
  jpHspPoints70?: boolean; jpHspOk?: boolean; jpHsp80Ok?: boolean;
  jpHspBand?: "80" | "70" | "below";
  sgOfferOk?: boolean; sgSalaryKnown?: boolean; sgSectorKnown?: boolean;
  sgEpFloorSgd?: number; sgEpFloorGeneralSgd?: number; sgEpFloorFinanceSgd?: number;
  sgEpSalaryOk?: boolean; sgEpGapSgd?: number; sgEpOk?: boolean;
  sgSPassFloorSgd?: number; sgSPassFloorGeneralSgd?: number; sgSPassFloorFinanceSgd?: number;
  sgSPassSalaryOk?: boolean; sgSPassGapSgd?: number; sgSPassOk?: boolean;
  sgC2Points?: number; sgC5PointsMin?: number; sgC5PointsMax?: number;
  sgKnownPointsMin?: number; sgKnownPointsMax?: number;
  sgStillNeededMin?: number; sgStillNeededMax?: number;
  sgCompassExempt?: boolean; sgCompassCheckedOrExempt?: boolean;
  sgQuotaChecked?: boolean; sgFamilySalaryOk?: boolean; sgCompassWording?: string;
  myOfferOk?: boolean; mySalaryKnown?: boolean; myManufacturingKnown?: boolean;
  myEpCategory?: "I" | "II" | "III" | null; myEpFloorRm?: number;
  myEpSalaryOk?: boolean; myEpGapRm?: number; myEpNeedsSectorCheck?: boolean;
  myQualExpOk?: boolean; myQualExpGapYears?: number; myEpOk?: boolean;
  myEmployerChecked?: boolean; myRemoteKnown?: boolean; myRemoteThresholdUsd?: number;
  myRemoteIncomeOk?: boolean; myRemoteGapUsd?: number; myRemoteTechConditional?: boolean;
  myForeignEmployerOk?: boolean; myContractOk?: boolean; myAgeOk?: boolean;
  myDeRantauOk?: boolean; myDeApprovalChecked?: boolean;
  myRptSalaryOk?: boolean; myRptEpYearsOk?: boolean; myRptExpOk?: boolean;
  myRptQualOk?: boolean; myRptTaxOk?: boolean; myRptMinimumsOk?: boolean;
  myRptPanelChecked?: boolean; myWording?: string;
  krOfferOk?: boolean; krSalaryKnown?: boolean; krE7TypeKnown?: boolean;
  krFloorKrw?: number; krSalaryOk?: boolean; krSalaryGapKrw?: number;
  krNeedsTypeCheck?: boolean; krFloorExpired?: boolean;
  krJobListedOk?: boolean; krJobListedKnown?: boolean;
  krQualExpOk?: boolean; krQualExpGapYears?: number; krE7Ok?: boolean;
  krEmployerChecked?: boolean; krInKoreaOk?: boolean;
  krF27AgePoints?: number; krF27EducationPoints?: number;
  krF27TopikPoints?: number; krF27IncomePoints?: number; krF27IncomeKnown?: boolean;
  krF27Points?: number; krF27Gap80?: number; krF27PointsOk?: boolean;
  krF27CategoryChecked?: boolean; krWording?: string;
  ptOfferOk?: boolean; ptSalaryKnown?: boolean; ptD1SalaryOk?: boolean;
  ptD1GapEur?: number; ptD1Ok?: boolean; ptContract6Ok?: boolean; ptContract12Ok?: boolean;
  ptD3QualOk?: boolean; ptD3Band?: "clear" | "amber" | "blocked" | "unknown";
  ptD3NeedsCheck?: boolean; ptD3GapEur?: number; ptD3Ok?: boolean;
  ptTechCertifiedOk?: boolean; ptTechSalaryOk?: boolean; ptTechGapEur?: number; ptTechOk?: boolean;
  ptRemoteOk?: boolean; ptRemoteForeignOk?: boolean; ptD8ThresholdEur?: number;
  ptD8IncomeOk?: boolean; ptD8GapEur?: number; ptD8Ok?: boolean;
  ptFamilyCount?: number; ptPrPortugueseOk?: boolean; ptEmployerChecked?: boolean; ptWording?: string;
  ptAmountsYear?: 2026 | 2027; ptAmountsExpired?: boolean;
};

export type VisaOption = {
  id: string;
  name: string;
  shortDescription: string;
  highlights: string[];
  eligibilityScore?: number;
};

// --- Phase 3: Explainable Scoring & Marginal Improvement Models ---

export type EligibilityStatus = 
  | "ELIGIBLE"
  | "LIKELY_ELIGIBLE"
  | "CONDITIONALLY_ELIGIBLE"
  | "BLOCKED" // Replaces NOT_ELIGIBLE for hard failures
  | "INSUFFICIENT_EVIDENCE";

export type EligibilityConfidence = "HIGH" | "MEDIUM" | "LOW";
export type RequirementType = "hard" | "conditional" | "points";

// Quantifies the heuristic effort to resolve a missing requirement
export type ActionMetrics = {
  cost: number;       // 1 (Low) to 5 (High)
  time: number;       // 1 (Fast) to 5 (Slow)
  difficulty: number; // 1 (Easy) to 5 (Hard)
  certainty: number;  // 1 (Uncertain) to 5 (Guaranteed if done)
};

export type Condition = 
  | { operator: ">=" | "<=" | "===" | "<" | ">"; field: string; value: any }
  | { operator: "in"; field: string; value: any[] }
  | { operator: "and" | "or"; conditions: Condition[] };

export type Requirement = {
  id: string;
  type: RequirementType;
  description: string;
  // Deterministic points awarded if met
  pointsAwarded: number; 
  // What action the user must take if this requirement is missing
  resolutionActionName?: string;
  // Effort required to meet this missing requirement
  actionMetrics?: ActionMetrics;
  // Dynamic AST condition evaluated by the Math Engine
  condition?: Condition;
};

export type EvaluatedRequirement = Requirement & {
  met: boolean;
  notes?: string;
  scoreImpact: number; // The actual points awarded (or 0)
};

export type ScoreBreakdown = {
  eligibilityFit: number;
  profileStrength: number;
  evidenceQuality: number; // Based on authority tier of matched evidence
  competitiveness: number; // Subjective or calculated against threshold
};

export type MarginalAction = {
  actionName: string;
  pointImpact: number;
  metrics: ActionMetrics;
  roiScore: number; // Return on Investment score for ranking
  requirementId: string;
};

export type WhatIfScenario = {
  targetAction: MarginalAction;
  newEligibilityStatus: EligibilityStatus;
  newBaseScore: number;
};

export type DeterministicEvaluation = {
  pathwayId: string;
  status: EligibilityStatus;
  baseScore: number;
  maxScore: number;
  scoreBreakdown: ScoreBreakdown;
  satisfiedRequirements: EvaluatedRequirement[];
  missingRequirements: EvaluatedRequirement[];
  blockingRequirements: EvaluatedRequirement[];
  marginalImprovements: MarginalAction[];
  topWhatIfScenario?: WhatIfScenario;
};

export type RecommendationConfidence = "HIGH" | "MEDIUM" | "LOW";

export type Citation = {
  title: string;
  url: string;
};

export type RankedPathway = DeterministicEvaluation & {
  name: string;
  country: string;
  reason: string;
  weaknesses: string[];
  documents: string[];
  next_steps: string[];
  citations: Citation[];
  estimated_timeline: string;
  top_improvement: string;
  eligibilityStatus?: string;
  source_freshness?: "VERIFIED" | "STALE" | "UNKNOWN";
};

export type ScoreResponse = {
  overall_score: number;
  summary: string;
  pathways: RankedPathway[];
};

// --- Phase 2: Evidence Grounding Models ---

export type AuthorityTier = 1 | 2 | 3 | 4 | 5;
export type DataFreshness = "VERIFIED" | "STALE" | "EXPIRED" | "UNKNOWN";

export type Evidence = {
  id: string;
  source_id: string;
  authority_tier: AuthorityTier;
  country: string;
  jurisdiction?: string;
  pathway?: string;
  claim_type: string;
  effective_from?: string;
  effective_until?: string;
  retrieved_at: string;
  source_url: string;
  source_title: string;
  verification_status: string;
  human_reviewed_at?: string | Date | null;
  human_reviewed_by?: string | null;
  content_hash: string;
  content: string;
};

export type CitationValidationResult = {
  valid: boolean;
  errors: string[];
};

export type ConflictDetectionResult = {
  hasConflict: boolean;
  conflictingClaims: Evidence[];
  resolvedEvidence: Evidence | null;
  message?: string;
};

// --- Phase 4: Agentic Workflow Models ---

export type CriticResult = {
  approved: boolean;
  feedback: string[];
  hallucinated_claims: string[];
};
