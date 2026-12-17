import type { DeterministicEvaluation, Evidence, CriticResult, RankedPathway } from "./types";
import { withRetry } from "./retry";
import { generateAiText } from "./ai-provider";

export async function evaluateSynthesizerOutput(
  // Kept for call-site compatibility; provider key now comes from env
  // (Gemini first) via lib/ai-provider.
  _apiKey: string,
  synthesizerOutputText: string,
  topEvaluations: DeterministicEvaluation[],
  evidenceList: Evidence[]
): Promise<CriticResult> {

  const prompt = `You are a strict QA Critic for an immigration AI system.
Your job is to read the proposed output from a junior synthesizer agent and reject it if it violates our strict deterministic rules.

RULE 1: The synthesizer MUST NOT invent "chance of approval" percentages or probabilistic forecasts (e.g. "You have a 78% chance").
RULE 2: The synthesizer MUST accurately reflect the deterministic Eligibility Status. (If the deterministic status says "BLOCKED", the synthesizer cannot claim they are "ELIGIBLE").
RULE 3: The synthesizer MUST NOT hallucinate citations. It can only cite the URLs provided in the Grounding Evidence.

Proposed Synthesizer Output:
${synthesizerOutputText}

Deterministic Ground Truth (Status & Scores):
${JSON.stringify(topEvaluations.map(e => ({ pathwayId: e.pathwayId, status: e.status, baseScore: e.baseScore })), null, 2)}

Grounding Evidence URLs available:
${JSON.stringify(evidenceList.map(e => e.source_url), null, 2)}

Evaluate the output. If it violates ANY rules, set "approved" to false and provide explicit "feedback". Otherwise, approve it.`;

  return withRetry(
    async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15_000);
      try {
        const { text } = await generateAiText({
          prompt,
          temperature: 0,
          maxOutputTokens: 500,
          signal: controller.signal,
          jsonSchemaName: "critic_evaluation",
          jsonSchema: {
            type: "object",
            additionalProperties: false,
            required: ["approved", "feedback", "hallucinated_claims"],
            properties: {
              approved: { type: "boolean" },
              feedback: { type: "array", items: { type: "string" } },
              hallucinated_claims: { type: "array", items: { type: "string" } },
            },
          },
        });
        return JSON.parse(text) as CriticResult;
      } finally {
        clearTimeout(timer);
      }
    },
    { attempts: 2, baseDelayMs: 200 }
  );
}
