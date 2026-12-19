import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mockDbQuery = vi.fn();
vi.mock("../lib/db", () => ({
  db: { query: (...args: any[]) => mockDbQuery(...args) },
}));

import { generateAiText, hasAiProvider, listLlmProviders } from "../lib/ai-provider";
import {
  guestCheckDecision,
  recordGuestCheck,
  clearGuestLimits,
  GUEST_LIMIT_MESSAGE,
} from "../lib/guest-limit";
import { getCachedResult, setCachedResult, clearResultCache, profileCacheKey } from "../lib/result-cache";
import { capChatHistory } from "../lib/chat-history";
import { retrieveEvidenceForQuery } from "../lib/evidence";

const originalEnv = { ...process.env };
const KEYS = [
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "GEMINI_API_KEY",
  "GROQ_API_KEY",
  "CLOUDFLARE_ACCOUNT_ID",
  "CLOUDFLARE_API_TOKEN",
  "OPENAI_API_KEY",
];

function openAiStyleResponse(text: string) {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: text } }],
      usage: { prompt_tokens: 100, completion_tokens: 50 },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}
function geminiResponse(text: string) {
  return new Response(
    JSON.stringify({
      candidates: [{ content: { parts: [{ text }] } }],
      usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 50 },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}
const err = (status: number) => new Response(JSON.stringify({ error: { message: "secret detail" } }), { status });

describe("PR13 free LLM fallback chain", () => {
  beforeEach(() => {
    for (const k of KEYS) delete process.env[k];
    clearGuestLimits();
    clearResultCache();
    mockDbQuery.mockReset();
  });
  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("chain order is Gemini -> Groq -> Cloudflare -> OpenAI, each key optional", () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "g";
    process.env.GROQ_API_KEY = "groq";
    process.env.CLOUDFLARE_ACCOUNT_ID = "acct";
    process.env.CLOUDFLARE_API_TOKEN = "cf";
    process.env.OPENAI_API_KEY = "oa";
    expect(listLlmProviders().map((p) => p.name)).toEqual(["gemini", "groq", "cloudflare", "openai"]);
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    expect(listLlmProviders().map((p) => p.name)).toEqual(["groq", "cloudflare", "openai"]);
    expect(hasAiProvider()).toBe(true);
  });

  it("works with zero new keys (Gemini only, as today)", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "g";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(geminiResponse("hello")));
    const out = await generateAiText({ prompt: "hi" });
    expect(out.text).toBe("hello");
    expect(out.provider).toBe("gemini");
  });

  it("Gemini 429 falls back to Groq free model with strict JSON schema", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "g";
    process.env.GROQ_API_KEY = "groq-key";
    const fetchSpy = vi
      .fn()
      .mockResolvedValueOnce(err(429))
      .mockResolvedValueOnce(openAiStyleResponse('{"summary":"ok"}'));
    vi.stubGlobal("fetch", fetchSpy);
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const out = await generateAiText({
      prompt: "private profile text",
      jsonSchema: { type: "object", properties: { summary: { type: "string" } }, required: ["summary"], additionalProperties: false },
      jsonSchemaName: "visa_analysis",
    });
    expect(out.provider).toBe("groq");
    expect(JSON.parse(out.text).summary).toBe("ok");
    const [url, opts] = fetchSpy.mock.calls[1];
    expect(String(url)).toContain("api.groq.com/openai/v1/chat/completions");
    const body = JSON.parse(opts.body);
    expect(body.model).toBe("openai/gpt-oss-120b");
    expect(body.response_format.type).toBe("json_schema");
    expect(body.response_format.json_schema.strict).toBe(true);
    // token/cost log: provider + tokens only, never prompt content or keys
    const logged = info.mock.calls.map((c) => String(c[0])).join("\n");
    expect(logged).toContain('"provider":"groq"');
    expect(logged).toContain('"promptTokens":100');
    expect(logged).not.toContain("private profile text");
    expect(logged).not.toContain("groq-key");
  });

  it("Groq 5xx falls back to Cloudflare Workers AI free model", async () => {
    process.env.GROQ_API_KEY = "groq";
    process.env.CLOUDFLARE_ACCOUNT_ID = "acct123";
    process.env.CLOUDFLARE_API_TOKEN = "cf-token";
    const fetchSpy = vi
      .fn()
      .mockResolvedValueOnce(err(503))
      .mockResolvedValueOnce(openAiStyleResponse("cf answer"));
    vi.stubGlobal("fetch", fetchSpy);
    const out = await generateAiText({ prompt: "hi" });
    expect(out.provider).toBe("cloudflare");
    expect(out.text).toBe("cf answer");
    const [url, opts] = fetchSpy.mock.calls[1];
    expect(String(url)).toContain("api.cloudflare.com/client/v4/accounts/acct123/ai/v1/chat/completions");
    expect(JSON.parse(opts.body).model).toBe("@cf/openai/gpt-oss-20b");
  });

  it("network failure falls back; OpenAI mini is last resort", async () => {
    process.env.GEMINI_API_KEY = "g";
    process.env.OPENAI_API_KEY = "oa";
    const fetchSpy = vi
      .fn()
      .mockRejectedValueOnce(new Error("socket hang up"))
      .mockResolvedValueOnce(openAiStyleResponse("openai answer"));
    vi.stubGlobal("fetch", fetchSpy);
    const out = await generateAiText({ prompt: "hi" });
    expect(out.provider).toBe("openai");
    expect(out.model).toBe("gpt-4o-mini");
  });

  it("all providers failing gives one plain error, no raw detail, no retry loop", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "g";
    process.env.GROQ_API_KEY = "groq";
    const fetchSpy = vi.fn().mockResolvedValue(err(429));
    vi.stubGlobal("fetch", fetchSpy);
    await expect(generateAiText({ prompt: "hi" })).rejects.toThrow(/temporarily unavailable/i);
    await expect(generateAiText({ prompt: "hi" })).rejects.not.toThrow(/secret detail/);
    expect(fetchSpy).toHaveBeenCalledTimes(4); // 2 providers x 2 calls, each tried once
  });

  it("validation/auth errors do not fall back (400/401 stop the chain)", async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "g";
    process.env.GROQ_API_KEY = "groq";
    const fetchSpy = vi.fn().mockResolvedValue(err(400));
    vi.stubGlobal("fetch", fetchSpy);
    await expect(generateAiText({ prompt: "hi" })).rejects.toThrow(/temporarily unavailable/i);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});

describe("PR24 guest limit (3 full checks/day)", () => {
  beforeEach(() => clearGuestLimits());
  const day1 = new Date("2026-12-18T10:00:00Z");

  it("guest: 1st-3rd allowed, 4th blocked with plain message", () => {
    const id = { userId: null, ip: "1.2.3.4", deviceId: "device-a" };
    expect(guestCheckDecision({ ...id, now: day1 }).allowed).toBe(true);
    recordGuestCheck({ ...id, now: day1 });
    expect(guestCheckDecision({ ...id, now: day1 }).allowed).toBe(true);
    recordGuestCheck({ ...id, now: day1 });
    expect(guestCheckDecision({ ...id, now: day1 }).allowed).toBe(true);
    recordGuestCheck({ ...id, now: day1 });
    const fourth = guestCheckDecision({ ...id, now: day1 });
    expect(fourth.allowed).toBe(false);
    expect(fourth.message).toBe(GUEST_LIMIT_MESSAGE);
    expect(GUEST_LIMIT_MESSAGE).toMatch(/free account/i);
  });

  it("next day allowed again; different device is a different guest", () => {
    const id = { userId: null, ip: "1.2.3.4", deviceId: "device-a" };
    recordGuestCheck({ ...id, now: day1 });
    recordGuestCheck({ ...id, now: day1 });
    expect(guestCheckDecision({ ...id, now: new Date("2026-12-19T10:00:00Z") }).allowed).toBe(true);
    expect(guestCheckDecision({ ...id, deviceId: "device-b", now: day1 }).allowed).toBe(true);
  });

  it("signed-in users are never guest-limited", () => {
    const id = { userId: "user_1", ip: "1.2.3.4", deviceId: "device-a" };
    for (let i = 0; i < 5; i++) recordGuestCheck({ ...id, now: day1 });
    expect(guestCheckDecision({ ...id, now: day1 }).allowed).toBe(true);
  });

  it("database count for the IP today also blocks (shared across instances)", () => {
    const d = guestCheckDecision({ userId: null, ip: "9.9.9.9", deviceId: null, now: day1, dbCountToday: 3 });
    expect(d.allowed).toBe(false);
  });
});

describe("PR13 profile cache + chat history cap", () => {
  beforeEach(() => clearResultCache());

  it("same answers + country hit cache within 24h, expire after", () => {
    const profile = { targetRegion: "canada", age: 28, nationality: "Pakistan" };
    const key = profileCacheKey(profile);
    expect(profileCacheKey({ nationality: "Pakistan", age: 28, targetRegion: "canada" })).toBe(key);
    const t0 = new Date("2026-12-18T10:00:00Z");
    setCachedResult(key, { response: { overall_score: 80, summary: "ok", pathways: [] }, sourceIds: ["s1"] }, t0);
    expect(getCachedResult(key, new Date(t0.getTime() + 23 * 3600_000))?.response.overall_score).toBe(80);
    expect(getCachedResult(key, new Date(t0.getTime() + 25 * 3600_000))).toBeNull();
  });

  it("chat history sent to LLM is capped at last 10 messages", () => {
    const msgs = Array.from({ length: 30 }, (_, i) => ({ role: "user" as const, content: `m${i}` }));
    const capped = capChatHistory(msgs);
    expect(capped).toHaveLength(10);
    expect(capped[0].content).toBe("m20");
    expect(capped[9].content).toBe("m29");
  });
});

describe("PR13 embedding failure -> deterministic evidence fetch (no silent switch)", () => {
  beforeEach(() => {
    for (const k of KEYS) delete process.env[k];
    mockDbQuery.mockReset();
  });
  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("no embedding key: fetches reviewed rows by country from DB instead of failing", async () => {
    mockDbQuery.mockResolvedValue({
      rows: [
        {
          id: "ev1",
          source_id: "ircc-1",
          authority_tier: 1,
          country: "Canada",
          pathway: "Express Entry",
          claim_type: "eligibility",
          source_url: "https://www.canada.ca/example",
          source_title: "IRCC",
          verification_status: "VERIFIED",
          human_reviewed_at: new Date().toISOString(),
          human_reviewed_by: "Ghulam Mustafa",
          retrieved_at: new Date().toISOString(),
          content_hash: "x",
          content: "Official rule text",
        },
      ],
    });
    const rows = await retrieveEvidenceForQuery("Express Entry requirements", ["Canada"], undefined, 5);
    expect(rows).toHaveLength(1);
    expect(rows[0].source_id).toBe("ircc-1");
    const sql = String(mockDbQuery.mock.calls[0][0]);
    expect(sql).toContain("immigration_evidence");
    expect(sql).not.toContain("match_evidence_v2");
  });
});
