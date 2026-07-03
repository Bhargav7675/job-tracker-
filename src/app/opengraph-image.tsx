import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const alt = BRAND.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0b0c14 0%, #1a1033 50%, #0b0c14 100%)",
          color: "white",
        }}
      >
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 48,
            fontWeight: 700,
            marginBottom: 24,
          }}
        >
          T
        </div>
        <div style={{ fontSize: 56, fontWeight: 700 }}>{BRAND.name}</div>
        <div style={{ fontSize: 24, color: "#a78bfa", marginTop: 12, textAlign: "center", maxWidth: 800 }}>
          {BRAND.tagline}
        </div>
      </div>
    ),
    { ...size }
  );
}
