import { ImageResponse } from "next/og";
import { publicEnv } from "@/lib/env";

export const runtime = "edge";
export const alt = "Messinian Stays — Short-term rental management";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "linear-gradient(135deg, #fbf9f4 0%, #efe7d8 60%, #c8b896 100%)",
          color: "#1a1c20",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 28,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              background: "#0b6b56",
            }}
          />
          {publicEnv.NEXT_PUBLIC_SITE_NAME}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            maxWidth: 980,
          }}
        >
          <div
            style={{
              fontSize: 88,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              fontWeight: 500,
            }}
          >
            Stress-free short-term rental management.
          </div>
          <div
            style={{
              fontSize: 30,
              opacity: 0.7,
              fontFamily: "sans-serif",
              maxWidth: 760,
            }}
          >
            Editorial photography, 24/7 guest care, dynamic pricing — across
            Greece.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            fontFamily: "sans-serif",
            opacity: 0.65,
          }}
        >
          <span>{publicEnv.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, "")}</span>
          <span>EL · EN</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
