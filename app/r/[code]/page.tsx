import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { DownloadButtons } from "@/components/download-buttons"
import { CopyButton } from "@/components/names/copy-button"
import { PryddWordmark } from "@/components/prydd-wordmark"
import { normalizeReferralCode } from "@/lib/referrals"
import { cn } from "@/lib/utils"

type Props = { params: Promise<{ code: string }> }

const TITLE = "You've been invited to Prydd"

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code: raw } = await params
  const code = normalizeReferralCode(raw)
  return {
    title: { absolute: TITLE },
    description: code ? `Join Prydd with invite code ${code}.` : undefined,
    alternates: code ? { canonical: `/r/${code}` } : undefined,
    // One page per person's code: worth sharing, not worth indexing.
    robots: { index: false, follow: false },
  }
}

/**
 * When Prydd is installed, iOS and Android open `/r/<code>` in the app
 * instead (see `public/.well-known`), so this page is only ever seen by
 * someone who still needs to install it.
 */
export default async function InvitePage({ params }: Props) {
  const { code: raw } = await params
  const code = normalizeReferralCode(raw)
  if (!code) notFound()

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="flex items-center px-6 py-6 md:px-10">
        <Link href="/" aria-label="Prydd home">
          <PryddWordmark />
        </Link>
      </header>

      <section className="flex flex-col items-center px-4 pt-8 pb-24 md:pt-20">
        <h1 className="text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
          {TITLE}
        </h1>

        <div className="mt-10 flex w-full max-w-md flex-col items-center rounded-[2rem] border border-border bg-card px-6 pt-7 pb-6 shadow-sm">
          <p className="text-sm text-muted-foreground">Invite code</p>
          <p
            className={cn(
              "mt-3 max-w-full break-all pl-[0.14em] text-center font-[family-name:var(--font-prydd)] font-bold leading-none tracking-[0.14em] select-all",
              code.length <= 8
                ? "text-5xl sm:text-6xl"
                : code.length <= 12
                  ? "text-3xl sm:text-4xl"
                  : "text-xl sm:text-4xl",
            )}
          >
            {code}
          </p>
          <CopyButton
            value={code}
            label="Copy invite code"
            text="Copy code"
            className="mt-6 h-10 px-4"
          />
        </div>

        <p className="mt-5 max-w-md text-center text-sm leading-6 text-balance text-muted-foreground">
          After you sign up, add this code in Settings under{" "}
          <span className="font-medium text-foreground">Invite friends</span>.
        </p>

        <DownloadButtons className="mt-10" />
      </section>
    </main>
  )
}
