import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { guestCheckDecision } from "@/lib/guest-limit";
import { countGuestSubmissionsToday, countMonthlySubmissions, getUserSubscription } from "@/lib/persistence";
import { FREE_MONTHLY_LIMIT } from "@/lib/stripe";
import type { CheckStatus } from "@/lib/check-limits";

export async function GET(req: Request) {
  const { userId } = await auth();
  if (userId) {
    const subscription = await getUserSubscription(userId);
    if (subscription?.plan === "pro" && subscription.status === "active") {
      const status: CheckStatus = { plan: "pro", limit: null, used: 0, remaining: null, period: null };
      return NextResponse.json(status);
    }
    const used = await countMonthlySubmissions(userId);
    const status: CheckStatus = {
      plan: "free",
      limit: FREE_MONTHLY_LIMIT,
      used,
      remaining: Math.max(0, FREE_MONTHLY_LIMIT - used),
      period: "month",
    };
    return NextResponse.json(status);
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const deviceId = req.headers.get("x-device-id")?.slice(0, 64) || null;
  const dbCountToday = deviceId ? 0 : await countGuestSubmissionsToday(ip);
  const d = guestCheckDecision({ userId, ip, deviceId, dbCountToday });
  const status: CheckStatus = { plan: "guest", limit: d.limit, used: d.used, remaining: d.remaining, period: "day" };
  return NextResponse.json(status);
}
