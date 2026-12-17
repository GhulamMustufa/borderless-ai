import { ImageResponse } from "next/og";

export const alt = "Borderless AI — Free Visa Eligibility Checker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, color: "#a78bfa", marginBottom: 28 }}>
          Official government rules · Honest scores
        </div>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.1 }}>
          Borderless AI
        </div>
        <div style={{ fontSize: 52, lineHeight: 1.25, marginTop: 24 }}>
          Free Visa Eligibility Checker
        </div>
        <div style={{ fontSize: 32, color: "#cbd5e1", marginTop: 36 }}>
          Check your chances in 2 minutes. No card needed.
        </div>
      </div>
    ),
    { ...size },
  );
}
