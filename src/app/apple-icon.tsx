import { ImageResponse } from "next/og";
import { getLogoDataUrl } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const logo = await getLogoDataUrl();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 35%, #1f2a10, #07080b 70%)",
          color: "#c5f536",
          fontSize: 84,
          fontWeight: 800,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
        {logo ? <img src={logo} width={112} height={150} alt="" /> : "S8"}
      </div>
    ),
    size,
  );
}
