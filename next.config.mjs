import { PHASE_PRODUCTION_BUILD } from "next/constants.js";

/** @type {(phase: string) => import('next').NextConfig} */
const nextConfig = (phase) => {
  if (phase === PHASE_PRODUCTION_BUILD && process.env.VERCEL_ENV === "production") {
    const missingKeys = ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"]
      .filter(key => !process.env[key]?.trim());
    if (missingKeys.length) {
      throw new Error(`Missing Clerk configuration for production: ${missingKeys.join(", ")}`);
    }
  }
  return {};
};

export default nextConfig;
