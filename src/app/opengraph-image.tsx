import { ImageResponse } from "next/og";

export const alt = "Photolizer — Biometric Passport Photo Studio & 300 DPI Print Sheets";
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
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #09090b 0%, #172554 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "28px",
            fontWeight: 700,
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            P
          </div>
          <span>Photolizer</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "60px", fontWeight: 800, lineHeight: 1.08 }}>
            Official Passport Photos &amp; 300 DPI Print Sheets
          </div>
          <div style={{ fontSize: "28px", color: "#cbd5e1" }}>
            Biometric face alignment • Consular backgrounds • Digital e-visa KB optimizer
          </div>
        </div>

        <div style={{ display: "flex", gap: "20px", fontSize: "22px", color: "#93c5fd" }}>
          <span>US 2×2 in</span>
          <span>•</span>
          <span>UK / Schengen 35×45 mm</span>
          <span>•</span>
          <span>Canada 50×70 mm</span>
          <span>•</span>
          <span>4×6 / 5×7 / A4</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
