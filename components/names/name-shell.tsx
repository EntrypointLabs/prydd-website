import type { ReactNode } from "react"
import { PryddWordmark } from "@/components/prydd-wordmark"
import { NAMES_HOST } from "@/lib/names"

/**
 * The frame around a name's card. Links are absolute: on `tolu.prydd.co`
 * every path is Tolu's card, so a relative `/download` would land back here.
 */
export function NameShell({ children }: { children: ReactNode }) {
  const home = `https://${NAMES_HOST}`
  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center justify-between px-5 py-6 md:px-10">
        <a href={home} aria-label="Prydd home">
          <PryddWordmark />
        </a>
        <a
          href={`${home}/download`}
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Get Prydd
        </a>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 pb-16">{children}</div>
    </main>
  )
}
