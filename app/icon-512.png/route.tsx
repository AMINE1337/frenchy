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
          background: "#178A4C",
          color: "#FFFFFF",
          fontSize: 320,
          fontWeight: 900,
          fontFamily: "sans-serif",
        }}
      >
        F
      </div>
    ),
    { width: 512, height: 512 },
  );
}
