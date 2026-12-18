/**
 * AI provider layer (PR 10 Gemini, PR 13 free fallback chain).
 *
 * Writing model (score + chat) fallback chain, each key optional:
 *   1. Gemini        GOOGLE_GENERATIVE_AI_API_KEY (or GEMINI_API_KEY)
 *   2. Groq (free)   GROQ_API_KEY
 *   3. Cloudflare    CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN (free)
 *   4. OpenAI mini   OPENAI_API_KEY
 * The next provider is tried ONLY on rate limit (429), server error
 * (5xx), timeout, or network failure — never on validation/auth errors
 * (400/401/403), and each provider is tried once (no retry loop).
 * With no new keys the site behaves exactly as before (Gemini only).
 *
 * IMPORTANT vector-space rule: embeddings NEVER switch provider silently.
 * Embeddings stay Gemini (OpenAI only when no Gemini key exists, as
 * before). If the embedding call fails, evidence retrieval falls back to
 * a deterministic database fetch by country (lib/evidence.ts), so a
 * check can still run on the writing-model chain alone.
 *
 * Errors shown to users are always plain. Provider bodies are never
 * returned; logs carry provider name, model, token counts and an
 * estimated cost only — never profile text or keys.
 */

export const EMBEDDING_DIMENSIONS = 1536; // db vector(1536) column
export const GEMINI_MODEL = "gemini-3.5-flash-lite"; // cheap lite model only
export const GEMINI_EMBEDDING_MODEL = "gemini-embedding-001";
export const GROQ_MODEL = "openai/gpt-oss-120b"; // free tier, strict JSON schema
export const CLOUDFLARE_MODEL = "@cf/openai/gpt-oss-20b"; // Workers AI free tier
export const OPENAI_MODEL = "gpt-4o-mini";
export const OPENAI_EMBEDDING_MODEL = "text-embedding-3-small";

export const AI_UNAVAILABLE_MESSAGE =
  "The AI check is temporarily unavailable. Please try again in a few minutes.";

export class AiProviderError extends Error {
  status: number;
  code: string;
  /** True when trying the next provider in the chain is sensible. */
  fallbackable: boolean;
  constructor(
    message: string = AI_UNAVAILABLE_MESSAGE,
    status = 503,
    code = "AI_UNAVAILABLE",
    fallbackable = false,
  ) {
    super(message);
    this.name = "AiProviderError";
    this.status = status;
    this.code = code;
    this.fallbackable = fallbackable;
  }
}

export type LlmProviderName = "gemini" | "groq" | "cloudflare" | "openai";

export type AiProvider = {
  name: "gemini" | "openai";
  apiKey: string;
  model: string;
  embeddingModel: string;
};

export type LlmProvider = {
  name: LlmProviderName;
  model: string;
  apiKey: string;
  accountId?: string;
};

/** Embedding provider (unchanged rule: Gemini, else OpenAI, never switch mid-flight). */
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

/** Writing-model chain in fallback order; only providers with keys set. */
export function listLlmProviders(): LlmProvider[] {
  const providers: LlmProvider[] = [];
  const geminiKey =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) providers.push({ name: "gemini", model: GEMINI_MODEL, apiKey: geminiKey });

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) providers.push({ name: "groq", model: GROQ_MODEL, apiKey: groqKey });

  const cfAccount = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const cfToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (cfAccount && cfToken) {
    providers.push({ name: "cloudflare", model: CLOUDFLARE_MODEL, apiKey: cfToken, accountId: cfAccount });
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) providers.push({ name: "openai", model: OPENAI_MODEL, apiKey: openaiKey });

  return providers;
}

export function hasAiProvider(): boolean {
  return listLlmProviders().length > 0;
}

export function aiModelName(): string {
  return listLlmProviders()[0]?.model ?? GEMINI_MODEL;
}

function requireEmbeddingProvider(): AiProvider {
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
 * Never falls back to another embedding provider (vector-space rule).
 */
export async function getAiEmbedding(
  text: string,
  taskType: "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT" = "RETRIEVAL_QUERY",
): Promise<number[]> {
  const provider = requireEmbeddingProvider();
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
  provider: LlmProviderName;
  promptTokens: number;
  completionTokens: number;
};

/** USD per 1M tokens (input/output), Dec 2026. Free tiers log $0. */
const COST_PER_1M: Record<LlmProviderName, { input: number; output: number }> = {
  gemini: { input: 0.3, output: 2.5 },
  groq: { input: 0, output: 0 },
  cloudflare: { input: 0, output: 0 },
  openai: { input: 0.15, output: 0.6 },
};

function logAiCall(result: GenerateAiTextResult): void {
  const rate = COST_PER_1M[result.provider];
  const estCostUsd =
    Math.round(
      ((result.promptTokens * rate.input + result.completionTokens * rate.output) / 1_000_000) *
        1_000_000,
    ) / 1_000_000;
  console.info(
    JSON.stringify({
      event: "ai_call",
      provider: result.provider,
      model: result.model,
      promptTokens: result.promptTokens,
      completionTokens: result.completionTokens,
      estCostUsd,
    }),
  );
}

const PROVIDER_TIMEOUT_MS = 20_000;

function providerSignal(callerSignal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(PROVIDER_TIMEOUT_MS);
  if (!callerSignal) return timeout;
  // AbortSignal.any is available in Node 20+ (Vercel runtime).
  return typeof AbortSignal.any === "function"
    ? AbortSignal.any([callerSignal, timeout])
    : callerSignal;
}

function httpError(provider: LlmProviderName, status: number): AiProviderError {
  console.error(`${provider} generate failed: HTTP ${status}`);
  const fallbackable = status === 429 || status >= 500;
  return new AiProviderError(
    AI_UNAVAILABLE_MESSAGE,
    status === 429 ? 429 : 503,
    "AI_UNAVAILABLE",
    fallbackable,
  );
}

async function callGemini(
  provider: LlmProvider,
  messages: AiMessage[],
  options: GenerateAiTextOptions,
  temperature: number,
  maxOutputTokens: number,
): Promise<GenerateAiTextResult> {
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
      signal: providerSignal(options.signal),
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
  if (!res.ok) throw httpError("gemini", res.status);
  const data = await res.json().catch(() => null);
  const text = (data?.candidates?.[0]?.content?.parts ?? [])
    .map((p: { text?: string }) => p.text ?? "")
    .join("")
    .trim();
  if (!text) throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, 503, "AI_UNAVAILABLE", true);
  return {
    text,
    model: GEMINI_MODEL,
    provider: "gemini",
    promptTokens: data?.usageMetadata?.promptTokenCount ?? 0,
    completionTokens: data?.usageMetadata?.candidatesTokenCount ?? 0,
  };
}

/** Groq, Cloudflare and OpenAI all speak OpenAI-style chat completions. */
async function callOpenAiStyle(
  provider: LlmProvider,
  messages: AiMessage[],
  options: GenerateAiTextOptions,
  temperature: number,
  maxOutputTokens: number,
): Promise<GenerateAiTextResult> {
  const url =
    provider.name === "groq"
      ? "https://api.groq.com/openai/v1/chat/completions"
      : provider.name === "cloudflare"
        ? `https://api.cloudflare.com/client/v4/accounts/${provider.accountId}/ai/v1/chat/completions`
        : "https://api.openai.com/v1/chat/completions";

  let systemText = options.system;
  let responseFormat: Record<string, unknown> | undefined;
  if (options.jsonSchema) {
    if (provider.name === "cloudflare") {
      // Workers AI JSON mode; schema goes in the instruction text.
      responseFormat = { type: "json_object" };
      systemText = `${systemText ?? ""}\nReply with ONLY a JSON object matching this schema: ${JSON.stringify(options.jsonSchema)}`.trim();
    } else {
      // Groq gpt-oss-120b and OpenAI mini both support strict JSON schema.
      responseFormat = {
        type: "json_schema",
        json_schema: {
          name: options.jsonSchemaName ?? "response",
          strict: true,
          schema: options.jsonSchema,
        },
      };
    }
  }

  const res = await fetch(url, {
    method: "POST",
    signal: providerSignal(options.signal),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${provider.apiKey}`,
    },
    body: JSON.stringify({
      model: provider.model,
      temperature,
      max_tokens: maxOutputTokens,
      ...(responseFormat ? { response_format: responseFormat } : {}),
      messages: [
        ...(systemText ? [{ role: "system", content: systemText }] : []),
        ...messages,
      ],
    }),
  });
  if (!res.ok) throw httpError(provider.name, res.status);
  const data = await res.json().catch(() => null);
  const text = data?.choices?.[0]?.message?.content?.trim() ?? "";
  if (!text) throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, 503, "AI_UNAVAILABLE", true);
  return {
    text,
    model: provider.model,
    provider: provider.name,
    promptTokens: data?.usage?.prompt_tokens ?? 0,
    completionTokens: data?.usage?.completion_tokens ?? 0,
  };
}

export async function generateAiText(
  options: GenerateAiTextOptions,
): Promise<GenerateAiTextResult> {
  const providers = listLlmProviders();
  if (providers.length === 0) {
    throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, 503, "MISSING_API_KEY");
  }
  const messages: AiMessage[] =
    options.messages ??
    [{ role: "user", content: options.prompt ?? "" }];
  const temperature = options.temperature ?? 0.2;
  const maxOutputTokens = Math.min(options.maxOutputTokens ?? 1200, 4000);

  let lastError: AiProviderError | null = null;
  for (const provider of providers) {
    try {
      const result =
        provider.name === "gemini"
          ? await callGemini(provider, messages, options, temperature, maxOutputTokens)
          : await callOpenAiStyle(provider, messages, options, temperature, maxOutputTokens);
      logAiCall(result);
      return result;
    } catch (err) {
      if (options.signal?.aborted) {
        // Caller gave up (overall timeout): do not start another provider.
        throw new AiProviderError(AI_UNAVAILABLE_MESSAGE, 503, "AI_UNAVAILABLE", false);
      }
      if (err instanceof AiProviderError) {
        if (!err.fallbackable) throw err;
        lastError = err;
        continue;
      }
      // Network failure / provider timeout: try the next provider.
      console.error(`${provider.name} generate failed: network/timeout`);
      lastError = new AiProviderError(AI_UNAVAILABLE_MESSAGE, 503, "AI_UNAVAILABLE", true);
    }
  }
  throw lastError ?? new AiProviderError();
}
