import { ImageResponse } from "next/og";
import { CREATORS } from "@/data/creators";
import { DIVISIONS } from "@/data/esports";
import { TITLE_COUNT } from "@/data/hall-of-fame";
import { getLogoDataUrl } from "@/lib/brand";
import { formatCompact } from "@/lib/format";

export const alt = "S8UL: live creators, esports, Hall of Fame and merch in one place";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social card shown when the preview link is shared in chats. Labelled as a concept, like the site itself. */
export default async function OpengraphImage() {
  const logo = await getLogoDataUrl();
  const subs = CREATORS.reduce((sum, c) => sum + (c.subscribers ?? 0), 0);
  const stats: [string, string][] = [
    [`${formatCompact(subs)}+`, "Subscribers"],
    [String(CREATORS.length), "Creators"],
    [String(DIVISIONS.length), "Divisions"],
    [String(TITLE_COUNT), "Titles"],
  ];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#07080b", color: "#e8e6de", padding: "60px 64px" }}>
        <div
          style={{
            position: "absolute",
            top: -300,
            left: -220,
            width: 820,
            height: 820,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(197,245,54,0.18), rgba(7,8,11,0) 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -340,
            right: -160,
            width: 820,
            height: 820,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(74,134,255,0.22), rgba(7,8,11,0) 65%)",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 5, color: "#c5f536", textTransform: "uppercase" }}>
            <div style={{ width: 14, height: 14, borderRadius: 9999, background: "#ff3352" }} />
            Live hub · Creators · Esports · Merch
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 168, fontWeight: 800, lineHeight: 1, letterSpacing: -6, color: "#f4f1e6" }}>S8UL</div>
            <div style={{ fontSize: 46, marginTop: 10, color: "#c5f536", letterSpacing: -1 }}>Same roots. New heights.</div>
          </div>

          <div style={{ display: "flex", gap: 52 }}>
            {stats.map(([value, label]) => (
              <div key={label} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 54, color: "#f4f1e6" }}>{value}</div>
                <div style={{ fontSize: 18, letterSpacing: 4, color: "#8e929b", textTransform: "uppercase" }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {logo ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 360 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
            <img src={logo} width={330} height={442} alt="" />
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            top: 56,
            right: 64,
            display: "flex",
            fontSize: 16,
            letterSpacing: 4,
            color: "#8e929b",
            textTransform: "uppercase",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 999,
            padding: "6px 14px",
          }}
        >
          Concept redesign
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "linear-gradient(90deg, #c5f536, #4a86ff, #ff6a1f)" }} />
      </div>
    ),
    size,
  );
}
