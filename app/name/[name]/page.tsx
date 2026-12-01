import type { Metadata } from "next"
import { notFound } from "next/navigation"
import QRCode from "qrcode"

import { CopyButton } from "@/components/names/copy-button"
import { NameShell } from "@/components/names/name-shell"
import { NameSleeve } from "@/components/names/name-sleeve"
import { NAMES_HOST, resolvePryddName } from "@/lib/names"

// Next reads segment config statically, so this must be a literal: how long a
// resolved card is reused before the backend is asked again.
export const revalidate = 60

type Props = { params: Promise<{ name: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params
  const found = await resolvePryddName(name)
  if (!found) return { title: "Name not found", robots: { index: false } }
  const title = `Pay ${found.name} on Prydd`
  const description = `${found.name}.${NAMES_HOST} · Send dollars in seconds`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: found.url },
    // Without these the card unfurls as the homepage in chat apps.
    openGraph: { type: "profile", url: found.url, siteName: "Prydd", title, description },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function NamePage({ params }: Props) {
  const { name } = await params
  const found = await resolvePryddName(name)
  if (!found) notFound()

  // A bare `solana:` address, so a wallet lets the sender pick any token.
  const qr = await QRCode.toString(`solana:${found.address}`, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#ffffff", light: "#00000000" },
  })

  return (
    <NameShell>
      <NameSleeve title={found.name}>
        <p className="text-sm text-white/55 [overflow-wrap:anywhere]">
          {found.name}.{NAMES_HOST}
        </p>
        <div className="mt-5 flex items-center gap-4">
          <div
            role="img"
            aria-label={`QR code for ${found.name}'s Solana address`}
            className="size-[84px] shrink-0 [&>svg]:size-full"
            dangerouslySetInnerHTML={{ __html: qr }}
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] tracking-[0.14em] text-white/45 uppercase">Solana address</p>
            <code className="mt-1.5 block break-all font-mono text-[12px] leading-[18px] text-white/85">
              {found.address}
            </code>
            <CopyButton
              value={found.address}
              label="Copy address"
              className="mt-3 h-8 border-white/20 px-3 text-xs text-white hover:bg-white/10"
            />
          </div>
        </div>
      </NameSleeve>
      <a
        href={`https://${NAMES_HOST}/send/${found.name}`}
        className="mt-8 flex h-12 w-full max-w-[380px] items-center justify-center rounded-full bg-white px-6 text-[15px] font-medium text-black transition-colors hover:bg-white/90"
      >
        Send to {found.name} with Prydd
      </a>
    </NameShell>
  )
}
