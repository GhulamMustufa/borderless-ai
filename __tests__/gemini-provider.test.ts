import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getAiProvider,
  generateAiText,
  getAiEmbedding,
  EMBEDDING_DIMENSIONS,
} from "../lib/ai-provider";
import { SEEDABLE_COUNTRIES } from "../lib/evidence-seed-registry";

const originalEnv = { ...process.env };

function geminiEmbeddingResponse(values: number[]) {
  return new Response(JSON.stringify({ embedding: { values } }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Gemini AI provider (PR 10)", () => {
  beforeEach(() => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENAI_API_KEY;
  });
  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  it("prefers Gemini key over OpenAI key", () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-gemini";
    process.env.OPENAI_API_KEY = "test-openai";
    expect(getAiProvider()?.name).toBe("gemini");
    expect(getAiProvider()?.model).toContain("flash-lite");
  });

  it("falls back to OpenAI only when no Gemini key", () => {
    process.env.OPENAI_API_KEY = "test-openai";
    expect(getAiProvider()?.name).toBe("openai");
  });

  it("no key = plain friendly error, no provider jargon", async () => {
    await expect(getAiEmbedding("hello")).rejects.toThrow(/temporarily unavailable/i);
    await expect(generateAiText({ prompt: "hi" })).rejects.toThrow(/temporarily unavailable/i);
  });

  it("Gemini embedding: 1536 dims requested, normalized to unit length", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-gemini";
    const raw = new Array(EMBEDDING_DIMENSIONS).fill(0.5);
    const fetchSpy = vi.fn().mockResolvedValue(geminiEmbeddingResponse(raw));
    vi.stubGlobal("fetch", fetchSpy);

    const vec = await getAiEmbedding("Canada Express Entry requirements");
    expect(vec).toHaveLength(1536);
    const norm = Math.sqrt(vec.reduce((s, x) => s + x * x, 0));
    expect(norm).toBeCloseTo(1, 6);

    const [url, opts] = fetchSpy.mock.calls[0];
    expect(String(url)).toContain("gemini-embedding-001:embedContent");
    expect(String(url)).not.toContain("test-gemini"); // key in header, never URL
    expect(opts.headers["x-goog-api-key"]).toBe("test-gemini");
    const body = JSON.parse(opts.body);
    expect(body.outputDimensionality).toBe(1536);
  });

  it("Gemini embedding wrong dimension fails closed with plain error", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-gemini";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(geminiEmbeddingResponse([0.1, 0.2])));
    await expect(getAiEmbedding("x")).rejects.toThrow(/temporarily unavailable/i);
  });

  it("Gemini quota error is plain, never raw provider body", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-gemini";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { message: "quota secret detail" } }), { status: 429 })
      )
    );
    await expect(getAiEmbedding("x")).rejects.toThrow(/temporarily unavailable/i);
    await expect(getAiEmbedding("x")).rejects.not.toThrow(/quota secret detail/);
  });

  it("Gemini LLM JSON mode parses candidates text", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-gemini";
    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: '{"summary":"ok","pathways":[]}' }] } }],
          usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchSpy);
    const out = await generateAiText({
      prompt: "hi",
      jsonSchema: { type: "object", properties: { summary: { type: "string" } } },
      maxOutputTokens: 500,
    });
    expect(JSON.parse(out.text).summary).toBe("ok");
    const body = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(body.generationConfig.responseMimeType).toBe("application/json");
    expect(body.generationConfig.maxOutputTokens).toBe(500);
  });

  it("registry has all 16 live countries with official URLs for Gemini reseed", () => {
    const ids = SEEDABLE_COUNTRIES.map((c) => c.id).sort();
    expect(ids).toEqual(["australia", "canada", "germany", "ireland", "japan", "malaysia", "netherlands", "new-zealand", "portugal", "singapore", "south-korea", "spain", "sweden", "uae", "uk", "usa"]);
    for (const country of SEEDABLE_COUNTRIES) {
      expect(country.evidence.length).toBeGreaterThan(0);
      for (const row of country.evidence) {
        expect(row.source_url).toMatch(/^https:\/\//);
        expect(row.source_url).toMatch(
          /(canada\.ca|gov\.uk|uscis\.gov|homeaffairs\.gov\.au|bamf\.de|make-it-in-germany\.com|ind\.nl|immigration\.govt\.nz|enterprise\.gov\.ie|irishimmigration\.ie|migrationsverket\.se|icp\.gov\.ae|gdrfad\.gov\.ae|u\.ae|mofa\.gov\.ae|added\.gov\.ae|inclusion\.gob\.es|boe\.es|ine\.es|mjusticia\.gob\.es|moj\.go\.jp|mom\.gov\.sg|ica\.gov\.sg|esd\.imi\.gov\.my|mida\.gov\.my|mdec\.my|talentcorp\.com\.my|motac\.gov\.my|immigration\.go\.kr|hikorea\.go\.kr|law\.go\.kr|visa\.go\.kr|work24\.go\.kr|aima\.gov\.pt|mne\.gov\.pt|diariodarepublica\.pt|dgert\.gov\.pt)/
        );
        expect(row.content.length).toBeGreaterThan(40);
      }
    }
  });
});
