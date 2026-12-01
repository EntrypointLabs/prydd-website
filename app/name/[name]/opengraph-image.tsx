import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import QRCode from "qrcode"

import { NAMES_HOST, resolvePryddName } from "@/lib/names"

export const alt = "A Prydd name card"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const revalidate = 3600

const CREAM = "#f6f5f1"
const SLEEVE = "#111111"

/** Google serves a font file cut to exactly the characters a card uses. */
async function googleFont(family: string, text: string, weight = 400): Promise<ArrayBuffer> {
  const css = await (
    await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`,
    )
  ).text()
  const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1]
  if (!url) throw new Error(`font ${family} unavailable`)
  return (await fetch(url)).arrayBuffer()
}

function asset(path: string): Promise<Buffer> {
  return readFile(join(process.cwd(), "public", path))
}

async function dataUrl(path: string, type: string): Promise<string> {
  return `data:${type};base64,${(await asset(path)).toString("base64")}`
}

/** The site's mark, recoloured: it ships black with a dark-mode override. */
function mark(svg: string, color: string): string {
  const flat = svg
    .replace(/@media[^{]*\{[^}]*\{[^}]*\}\s*\}/, "")
    .replace(/fill:\s*#000/, `fill: ${color}`)
  return `data:image/svg+xml;base64,${Buffer.from(flat).toString("base64")}`
}

export default async function Image({ params }: { params: Promise<{ name: string }> }) {
  try {
    return await card((await params).name)
  } catch {
    // A font or asset fetch failing must not leave the link with no picture.
    const fallback = await asset("prydd/og-image.png")
    return new Response(new Uint8Array(fallback), { headers: { "Content-Type": "image/png" } })
  }
}

async function card(name: string) {
  const found = await resolvePryddName(name)
  // A name nobody holds shares the site's own picture.
  if (!found) throw new Error("no such name")
  const title = found.name
  const link = `${found.name}.${NAMES_HOST}`
  const address = found.address

  const qr = `data:image/svg+xml;base64,${Buffer.from(
    await QRCode.toString(`solana:${address}`, {
      type: "svg",
      margin: 0,
      errorCorrectionLevel: "M",
      color: { dark: "#ffffff", light: "#00000000" },
    }),
  ).toString("base64")}`

  const [sky, logo, markSvg, gothic, sans, mono] = await Promise.all([
    dataUrl("prydd/landscape-sky.jpg", "image/jpeg"),
    dataUrl("prydd/logo-white.png", "image/png"),
    asset("prydd/mark.svg").then((b) => b.toString("utf8")),
    googleFont("UnifrakturMaguntia", title),
    googleFont("Inter", `${link}SOLANA ADDRESS`, 500),
    googleFont("JetBrains+Mono", address),
  ])

  const nameSize = title.length <= 12 ? 92 : title.length <= 16 ? 72 : 58

  const image = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
        <img src={sky} width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0) 50%, rgba(0,0,0,0.1))",
          }}
        />
        <img src={logo} width={186} height={41} style={{ position: "absolute", left: 56, top: 44 }} />

        <div style={{ position: "absolute", left: 270, top: 104, width: 660, height: 470, display: "flex" }}>
          <div
            style={{
              position: "absolute",
              left: 28,
              right: 28,
              top: 0,
              height: 260,
              background: CREAM,
              borderRadius: 30,
              transform: "rotate(-3deg)",
              padding: "22px 40px",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontFamily: "Unifraktur", fontSize: nameSize, lineHeight: 1, color: "#000" }}>{title}</div>
            <img src={mark(markSvg, "#000000")} width={28} height={29} style={{ marginTop: 14 }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 124,
              bottom: 0,
              background: SLEEVE,
              borderRadius: 38,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              padding: "54px 48px 0",
              boxShadow: "0 30px 60px rgba(0,0,0,0.35)",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 285,
                top: -45,
                width: 90,
                height: 90,
                borderRadius: 45,
                background: CREAM,
              }}
            />
            <div style={{ fontFamily: "Inter", fontSize: 28, color: "rgba(255,255,255,0.55)" }}>{link}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 32, marginTop: 30 }}>
              <img src={qr} width={170} height={170} />
              <div style={{ display: "flex", flexDirection: "column", width: 360 }}>
                <div style={{ fontFamily: "Inter", fontSize: 18, letterSpacing: 3, color: "rgba(255,255,255,0.45)" }}>
                  SOLANA ADDRESS
                </div>
                <div
                  style={{
                    fontFamily: "Mono",
                    fontSize: 25,
                    lineHeight: 1.45,
                    color: "rgba(255,255,255,0.88)",
                    marginTop: 12,
                    wordBreak: "break-all",
                  }}
                >
                  {address}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Unifraktur", data: gothic, weight: 400, style: "normal" },
        { name: "Inter", data: sans, weight: 500, style: "normal" },
        { name: "Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  )
  // Drawn here rather than while streaming, so a failure reaches the fallback.
  const png = await image.arrayBuffer()
  return new Response(png, { headers: { "Content-Type": "image/png" } })
}
