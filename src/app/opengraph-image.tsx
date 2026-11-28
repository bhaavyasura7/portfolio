import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Bhaavya Sura, Full Stack Developer working on ML and DevOps";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const avatar = await readFile(join(process.cwd(), "public/avatar.png"), "base64");
const avatarSrc = `data:image/png;base64,${avatar}`;

const CHIPS = ["Full Stack", "Machine Learning", "WebRTC", "DevOps"];

/** Social preview card shown when the portfolio link is shared. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#0a0509",
          color: "#fafafa",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
          <div style={{ fontSize: 22, letterSpacing: 6, color: "#f472b6", textTransform: "uppercase" }}>Portfolio</div>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -4, lineHeight: 1, marginTop: 18 }}>
            Bhaavya Sura
          </div>
          <div style={{ fontSize: 36, color: "#a1a1aa", marginTop: 22, lineHeight: 1.25 }}>
            Full Stack Developer &middot; ML &amp; DevOps
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 36 }}>
            {CHIPS.map((c) => (
              <div
                key={c}
                style={{
                  display: "flex",
                  fontSize: 22,
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: "1.5px solid #4a1d36",
                  backgroundColor: "#1a0b14",
                  color: "#fbcfe8",
                }}
              >
                {c}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            width: 330,
            height: 330,
            borderRadius: 999,
            overflow: "hidden",
            border: "6px solid #3b1029",
            backgroundColor: "#150910",
          }}
        >
          <img src={avatarSrc} width={330} height={370} style={{ objectFit: "cover" }} alt="" />
        </div>
      </div>
    ),
    size,
  );
}
