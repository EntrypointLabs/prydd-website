import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"

import { CopyButton } from "@/components/names/copy-button"
import { NameShell } from "@/components/names/name-shell"
import { NAMES_HOST, resolvePryddName } from "@/lib/names"

// Next reads segment config statically, so this must be a literal: how long a
// resolved card is reused before Solana is asked again.
export const revalidate = 60

type Props = { params: Promise<{ name: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params
  const found = await resolvePryddName(name)
  if (!found) return { title: "Name not found", robots: { index: false } }
  return {
    title: `${found.name} on Prydd`,
    description: `Send money to ${found.snsName} with Prydd.`,
    alternates: { canonical: found.url },
  }
}

export default async function NamePage({ params }: Props) {
  const { name } = await params
  const found = await resolvePryddName(name)
  if (!found) notFound()

  const explorer = `https://solscan.io/account/${found.address}${
    found.cluster === "devnet" ? "?cluster=devnet" : ""
  }`

  return (
    <NameShell>
      <article className="w-full max-w-md rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-foreground text-2xl font-semibold uppercase text-background"
          >
            {found.name[0]}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-3xl font-semibold tracking-[-0.03em]">{found.name}</h1>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">{found.snsName}</p>
          </div>
          {found.cluster === "devnet" ? (
            <span className="ml-auto shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              Devnet
            </span>
          ) : null}
        </div>

        <div className="mt-8">
          <p className="text-sm text-muted-foreground">Prydd account address</p>
          <div className="mt-2 flex items-start gap-3">
            <code className="min-w-0 flex-1 break-all font-mono text-[15px] leading-6 text-foreground">
              {found.address}
            </code>
            <CopyButton value={found.address} label="Copy address" />
          </div>
        </div>

        <p className="mt-6 text-sm leading-6 text-muted-foreground">
          Send dollars to <span className="font-medium text-foreground">{found.snsName}</span> from
          Prydd or any Solana wallet. It always resolves to this address.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={`https://${NAMES_HOST}/download`}
            className="flex h-12 items-center justify-center rounded-full bg-foreground px-5 text-[15px] font-medium text-background sm:flex-1"
          >
            Send with Prydd
          </a>
          <a
            href={explorer}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-border px-5 text-[15px] font-medium"
          >
            View on Solscan
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </article>
    </NameShell>
  )
}
