import { ImageResponse } from "next/og";

export const alt = "Borderless AI — Free Visa Checker, by Ghulam Mustafa / GM Labs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", padding: "80px", backgroundColor: "#ffffff", color: "#0f172a", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 36 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, backgroundColor: "#4f46e5", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700 }}>B</div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>Borderless AI</div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.1 }}>Free Visa Checker</div>
        <div style={{ fontSize: 36, color: "#475569", marginTop: 28, lineHeight: 1.35 }}>
          Check if you can apply, in 2 minutes. Official government rules. No card needed.
        </div>
        <div style={{ fontSize: 30, color: "#4f46e5", marginTop: 40, fontWeight: 600 }}>
          By Ghulam Mustafa / GM Labs
        </div>
      </div>
    ),
    { ...size },
  );
}
