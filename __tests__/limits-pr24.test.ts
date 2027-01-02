import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import {
  GUEST_DAILY_LIMIT,
  GUEST_LIMIT_MESSAGE,
  guestCheckDecision,
  recordGuestCheck,
  clearGuestLimits,
} from "../lib/guest-limit";
import { FREE_MONTHLY_LIMIT } from "../lib/stripe";
import { checksRemainingLabel } from "../lib/check-limits";

const mockAuth = vi.fn();
const mockCountMonthly = vi.fn();
const mockCountGuestToday = vi.fn();
const mockSubscription = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));
vi.mock("@/lib/persistence", () => ({
  countMonthlySubmissions: (...a: unknown[]) => mockCountMonthly(...a),
  countGuestSubmissionsToday: (...a: unknown[]) => mockCountGuestToday(...a),
  getUserSubscription: (...a: unknown[]) => mockSubscription(...a),
}));

describe("PR24 limits guest 3/day free 10/month", () => {
  beforeEach(() => {
    clearGuestLimits();
    vi.clearAllMocks();
    mockCountGuestToday.mockResolvedValue(0);
  });
  const day = new Date("2026-12-19T10:00:00Z");
  const id = { userId: null, ip: "1.2.3.4", deviceId: "device-a", now: day };

  it("guest 1st-3rd allowed with remaining, 4th blocked", () => {
    expect(GUEST_DAILY_LIMIT).toBe(3);
    expect(guestCheckDecision(id)).toMatchObject({ allowed: true, used: 0, limit: 3, remaining: 3 });
    recordGuestCheck(id);
    expect(guestCheckDecision(id).remaining).toBe(2);
    recordGuestCheck(id);
    expect(guestCheckDecision(id).remaining).toBe(1);
    recordGuestCheck(id);
    const fourth = guestCheckDecision(id);
    expect(fourth).toMatchObject({ allowed: false, used: 3, limit: 3, remaining: 0 });
    expect(GUEST_LIMIT_MESSAGE).toMatch(/10 checks a month/);
  });

  it("failed check does not count: decision alone never records", () => {
    for (let i = 0; i < 4; i++) {
      expect(guestCheckDecision(id)).toMatchObject({ allowed: true, remaining: 3 });
    }
  });

  it("free monthly limit is 10 and labels are plain", () => {
    expect(FREE_MONTHLY_LIMIT).toBe(10);
    expect(checksRemainingLabel({ plan: "guest", limit: 3, used: 1, remaining: 2, period: "day" })).toBe("2 free checks left today");
    expect(checksRemainingLabel({ plan: "free", limit: 10, used: 9, remaining: 1, period: "month" })).toBe("1 free check left this month");
    expect(checksRemainingLabel({ plan: "guest", limit: 3, used: 3, remaining: 0, period: "day" })).toMatch(/done today/);
  });

  it("remaining API: guest, free and pro", async () => {
    const { GET } = await import("../app/api/checks-remaining/route");
    recordGuestCheck({ ...id, now: new Date() });
    mockAuth.mockResolvedValue({ userId: null });
    let res = await GET(new Request("http://localhost/api/checks-remaining", {
      headers: { "x-forwarded-for": "1.2.3.4", "x-device-id": "device-a" },
    }));
    expect(await res.json()).toMatchObject({ plan: "guest", limit: 3, used: 1, remaining: 2, period: "day" });

    mockAuth.mockResolvedValue({ userId: "u1" });
    mockSubscription.mockResolvedValue({ plan: "free", status: "active" });
    mockCountMonthly.mockResolvedValue(7);
    res = await GET(new Request("http://localhost/api/checks-remaining"));
    expect(await res.json()).toMatchObject({ plan: "free", limit: 10, used: 7, remaining: 3, period: "month" });

    mockSubscription.mockResolvedValue({ plan: "pro", status: "active" });
    res = await GET(new Request("http://localhost/api/checks-remaining"));
    expect(await res.json()).toMatchObject({ plan: "pro", limit: null, remaining: null });
  });

  it("copy everywhere says 3/day and 10/month", () => {
    const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
    expect(read("app/page.tsx")).toContain("Guest: 3 free checks a day");
    expect(read("app/page.tsx")).toContain("Free account: 10 free checks a month + AI chat");
    expect(read("app/privacy/page.tsx")).toMatch(/3 full checks a day/);
    expect(read("app/terms/page.tsx")).toMatch(/10 visa checks per month/);
    expect(read("components/ChecksRemaining.tsx")).toMatch(/checks-remaining/);
    expect(read("app/form/page.tsx")).toMatch(/ChecksRemaining/);
    expect(read("app/results/page.tsx")).toMatch(/ChecksRemaining/);
  });
});
