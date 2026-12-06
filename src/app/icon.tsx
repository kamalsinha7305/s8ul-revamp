import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Favicon: a lime "S8" badge (the full logo is unreadable at 32px). */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#c5f536",
          color: "#07080b",
          borderRadius: 9,
          fontSize: 19,
          fontWeight: 800,
          letterSpacing: -1,
        }}
      >
        S8
      </div>
    ),
    size,
  );
}
