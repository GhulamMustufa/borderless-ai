/**
 * Single AI provider layer (PR 10).
 *
 * Gemini first: GOOGLE_GENERATIVE_AI_API_KEY (or GEMINI_API_KEY) wins when
 * present. OpenAI is only a fallback when no Gemini key exists, because
 * OpenAI credits ran out in production on 18 Dec 2026.
 *
 * IMPORTANT vector-space rule: embeddings from different providers are not
 * comparable. Provider is chosen by which key exists, never by retrying the
 * other provider after a failure. After switching keys, the owner must
 * re-seed every country from /admin/seed-evidence so stored vectors and
 * query vectors come from the same provider.
 *
 * Errors shown to users are always plain. Provider bodies are logged
 * server-side by status only, never returned, and keys never appear in
 * URLs, logs, or errors.
 */

export const EMBEDDING_DIMENSIONS = 1536; // db vector(1536) column
export const GEMINI_MODEL = "gemini-3.5-flash-lite"; // cheap lite model only
export const GEMINI_EMBEDDING_MODEL = "gemini-embedding-001";
export const OPENAI_MODEL = "gpt-4o-mini";
export const OPENAI_EMBEDDING_MODEL = "text-embedding-3-small";

export const AI_UNAVAILABLE_MESSAGE =
  "The AI check is temporarily unavailable. Please try again in a few minutes.";

export class AiProviderError extends Error {
  status: number;
  code: string;
  constructor(message: string = AI_UNAVAILABLE_MESSAGE, status = 503, code = "AI_UNAVAILABLE") {
    super(message);
    this.name = "AiProviderError";
    this.status = status;
    this.code = code;
  }
}

export type AiProvider = {
  name: "gemini" | "openai";
  apiKey: string;
  model: string;
  embeddingModel: string;
};

export function getAiProvider(): AiProvider | null {
  const geminiKey =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    return {
      name: "gemini",
      apiKey: geminiKey,
      model: GEMINI_MODEL,
      embeddingModel: GEMINI_EMBEDDING_MODEL,
    };
  }
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return {
      name: "openai",
      apiKey: openaiKey,
      model: OPENAI_MODEL,
      embeddingModel: OPENAI_EMBEDDING_MODEL,
    };
  }
  return null;
}

export function hasAiProvider(): boolean {
  return getAiProvider() !== null;
}

export function aiModelName(): string {
  return getAiProvider()?.model ?? GEMINI_MODEL;
}

function requireProvider(): AiProvider {
  const provider = getAiProvider();
  if (!provider) throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, 503, "MISSING_API_KEY");
  return provider;
}

function normalizeVector(values: number[]): number[] {
  const norm = Math.sqrt(values.reduce((sum, x) => sum + x * x, 0));
  if (!Number.isFinite(norm) || norm === 0) {
    throw new AiProviderError();
  }
  return values.map((x) => x / norm);
}

function validateVector(values: unknown): number[] {
  if (
    !Array.isArray(values) ||
    values.length !== EMBEDDING_DIMENSIONS ||
    !values.every((x) => typeof x === "number" && Number.isFinite(x))
  ) {
    throw new AiProviderError();
  }
  return values as number[];
}

/**
 * Embedding for evidence seed (document) and retrieval (query).
 * Gemini truncated dims (1536 < 3072) must be normalized manually.
 */
export async function getAiEmbedding(
  text: string,
  taskType: "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT" = "RETRIEVAL_QUERY",
): Promise<number[]> {
  const provider = requireProvider();
  const input = text.replace(/\n/g, " ").slice(0, 8000);

  if (provider.name === "gemini") {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_EMBEDDING_MODEL}:embedContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": provider.apiKey,
        },
        body: JSON.stringify({
          content: { parts: [{ text: input }] },
          taskType,
          outputDimensionality: EMBEDDING_DIMENSIONS,
        }),
      },
    );
    if (!res.ok) {
      console.error(`Gemini embedding failed: HTTP ${res.status}`);
      throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, res.status === 429 ? 429 : 503, "EMBEDDING_FAILURE");
    }
    const data = await res.json().catch(() => null);
    return normalizeVector(validateVector(data?.embedding?.values));
  }

  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${provider.apiKey}`,
    },
    body: JSON.stringify({ input, model: OPENAI_EMBEDDING_MODEL }),
  });
  if (!res.ok) {
    console.error(`OpenAI embedding failed: HTTP ${res.status}`);
    throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, res.status === 429 ? 429 : 503, "EMBEDDING_FAILURE");
  }
  const data = await res.json().catch(() => null);
  return validateVector(data?.data?.[0]?.embedding);
}

export type AiMessage = { role: "user" | "assistant" | "system"; content: string };

export type GenerateAiTextOptions = {
  prompt?: string;
  system?: string;
  messages?: AiMessage[];
  temperature?: number;
  maxOutputTokens?: number;
  /** JSON schema; when set, provider is asked for JSON only. */
  jsonSchema?: Record<string, unknown>;
  jsonSchemaName?: string;
  signal?: AbortSignal;
};

export type GenerateAiTextResult = {
  text: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
};

export async function generateAiText(
  options: GenerateAiTextOptions,
): Promise<GenerateAiTextResult> {
  const provider = requireProvider();
  const messages: AiMessage[] =
    options.messages ??
    [{ role: "user", content: options.prompt ?? "" }];
  const temperature = options.temperature ?? 0.2;
  const maxOutputTokens = Math.min(options.maxOutputTokens ?? 1200, 4000);

  if (provider.name === "gemini") {
    const contents = messages
      .filter((m) => m.role !== "system" && m.content.trim())
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));
    const systemText =
      options.system ??
      messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        signal: options.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": provider.apiKey,
        },
        body: JSON.stringify({
          ...(systemText
            ? { systemInstruction: { parts: [{ text: systemText }] } }
            : {}),
          contents,
          generationConfig: {
            temperature,
            maxOutputTokens,
            ...(options.jsonSchema
              ? {
                  responseMimeType: "application/json",
                  responseJsonSchema: options.jsonSchema,
                }
              : {}),
          },
        }),
      },
    );
    if (!res.ok) {
      console.error(`Gemini generateContent failed: HTTP ${res.status}`);
      throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, res.status === 429 ? 429 : 503);
    }
    const data = await res.json().catch(() => null);
    const text = (data?.candidates?.[0]?.content?.parts ?? [])
      .map((p: { text?: string }) => p.text ?? "")
      .join("")
      .trim();
    if (!text) throw new AiProviderError();
    return {
      text,
      model: GEMINI_MODEL,
      promptTokens: data?.usageMetadata?.promptTokenCount ?? 0,
      completionTokens: data?.usageMetadata?.candidatesTokenCount ?? 0,
    };
  }

  const openaiMessages = [
    ...(options.system ? [{ role: "system", content: options.system }] : []),
    ...messages,
  ];
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: options.signal,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${provider.apiKey}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature,
      max_tokens: maxOutputTokens,
      ...(options.jsonSchema
        ? {
            response_format: {
              type: "json_schema",
              json_schema: {
                name: options.jsonSchemaName ?? "response",
                strict: true,
                schema: options.jsonSchema,
              },
            },
          }
        : {}),
      messages: openaiMessages,
    }),
  });
  if (!res.ok) {
    console.error(`OpenAI chat failed: HTTP ${res.status}`);
    throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, res.status === 429 ? 429 : 503);
  }
  const data = await res.json().catch(() => null);
  const text = data?.choices?.[0]?.message?.content?.trim() ?? "";
  if (!text) throw new AiProviderError();
  return {
    text,
    model: OPENAI_MODEL,
    promptTokens: data?.usage?.prompt_tokens ?? 0,
    completionTokens: data?.usage?.completion_tokens ?? 0,
  };
}
