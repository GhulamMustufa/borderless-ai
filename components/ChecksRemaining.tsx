"use client";

import { useEffect, useState } from "react";
import { checksRemainingLabel, type CheckStatus } from "@/lib/check-limits";

export function getOrCreateDeviceId(): string {
  try {
    let id = localStorage.getItem("borderless-device-id") ?? "";
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("borderless-device-id", id);
    }
    return id;
  } catch {
    return "";
  }
}

export function ChecksRemaining({ className = "" }: { className?: string }) {
  const [status, setStatus] = useState<CheckStatus | null>(null);
  useEffect(() => {
    const deviceId = getOrCreateDeviceId();
    fetch("/api/checks-remaining", {
      headers: deviceId ? { "x-device-id": deviceId } : {},
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.plan === "string") setStatus(data as CheckStatus);
      })
      .catch(() => {});
  }, []);
  if (!status) return null;
  return (
    <p
      data-testid="checks-remaining"
      className={`inline-flex items-center rounded-full border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1 text-[13px] font-semibold text-indigo-900 dark:text-indigo-200 ${className}`}
      role="status"
    >
      {checksRemainingLabel(status)}
      {status.plan === "guest" && status.remaining !== null && status.remaining > 0
        ? " · free account: 10/month + AI chat"
        : ""}
    </p>
  );
}
