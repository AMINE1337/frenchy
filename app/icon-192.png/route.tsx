import { ImageResponse } from "next/og";

// PWA icon generated at request time (keeps the repo text-only).
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#2FBF71",
          color: "#FFFFFF",
          fontSize: 120,
          fontWeight: 900,
          fontFamily: "sans-serif",
        }}
      >
        F
      </div>
    ),
    { width: 192, height: 192 },
  );
}
