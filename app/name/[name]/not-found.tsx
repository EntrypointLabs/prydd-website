import { NameShell } from "@/components/names/name-shell"
import { NAMES_HOST } from "@/lib/names"

export default function NameNotFound() {
  return (
    <NameShell>
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-semibold tracking-[-0.03em]">Nobody has this name yet</h1>
        <p className="mt-3 text-base text-muted-foreground">
          Get Prydd and it could be yours. Your name works as a link like this one and as an
          address anyone can send dollars to.
        </p>
        <a
          href={`https://${NAMES_HOST}/download`}
          className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background"
        >
          Get Prydd
        </a>
      </div>
    </NameShell>
  )
}
