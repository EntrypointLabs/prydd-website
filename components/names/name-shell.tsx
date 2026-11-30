import type { ReactNode } from "react"
import { PryddWordmark } from "@/components/prydd-wordmark"
import { NAMES_HOST } from "@/lib/names"

/**
 * The frame around a name's card: the card sits on the sky. Links are
 * absolute: on `tolu.prydd.co` every path is Tolu's card, so a relative
 * `/download` would land back here.
 */
export function NameShell({ children }: { children: ReactNode }) {
  const home = `https://${NAMES_HOST}`
  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-[#a9bcd0] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[url(/prydd/landscape-sky.jpg)] bg-cover bg-center" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-black/25 via-transparent to-black/10" />
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-10 md:py-7">
        <a href={home} aria-label="Prydd home" className="text-white">
          <PryddWordmark />
        </a>
        <a
          href={`${home}/download`}
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white/90"
        >
          Get Prydd
        </a>
      </header>
      <div className="flex flex-col items-center px-6 pt-8 pb-16 md:pt-[10vh]">{children}</div>
    </main>
  )
}
