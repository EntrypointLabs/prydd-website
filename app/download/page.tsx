import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { PryddWordmark } from "@/components/prydd-wordmark"
import { DownloadButtons } from "@/components/download-buttons"

export default function DownloadPage() {
  return (
    <main className="relative min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between px-6 py-6 md:px-10">
        <Link href="/" aria-label="Prydd home">
          <PryddWordmark />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>
      </header>

      <section className="flex flex-col items-center px-5 pt-14 pb-24 md:pt-24">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.04em] text-center max-w-3xl leading-[1.05] text-balance">
          Get Prydd on your iPhone.
        </h1>

        <p className="mt-6 text-base sm:text-lg text-muted-foreground text-center max-w-lg leading-relaxed">
          Hold dollars, add money in local currency and send to anyone in seconds.
          Prydd is in public beta, so the app installs through Apple&apos;s TestFlight.
        </p>

        <DownloadButtons className="mt-10" />

        <ol className="mt-14 w-full max-w-md grid gap-px bg-border rounded-2xl overflow-hidden border border-border text-sm">
          {[
            "Open this page on your iPhone and tap Download for iPhone.",
            "Install TestFlight if asked, then tap Accept and Install.",
            "Open Prydd, confirm your email with the code we send, then create your passkey.",
          ].map((step, index) => (
            <li key={step} className="flex gap-4 bg-background px-5 py-4">
              <span className="font-mono tabular-nums text-muted-foreground">{index + 1}</span>
              <span className="text-foreground/90 leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-xs text-muted-foreground text-center max-w-md">
          Requires an iPhone. By installing, you agree to our{" "}
          <Link href="/legal/terms-of-service" className="underline underline-offset-2 hover:text-foreground">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy-policy" className="underline underline-offset-2 hover:text-foreground">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </main>
  )
}
