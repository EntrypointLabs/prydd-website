import { NameShell } from "@/components/names/name-shell"
import { NameSleeve } from "@/components/names/name-sleeve"
import { NAMES_HOST } from "@/lib/names"

export default function NameNotFound() {
  return (
    <NameShell>
      <NameSleeve title="Nobody yet">
        <p className="text-[15px] leading-6 text-white/75">
          This name is free. Get Prydd and it could be yours: a link like this one that anyone can pay you through.
        </p>
      </NameSleeve>
      <a
        href={`https://${NAMES_HOST}/download`}
        className="mt-8 flex h-12 w-full max-w-[380px] items-center justify-center rounded-full bg-white px-6 text-[15px] font-medium text-black transition-colors hover:bg-white/90"
      >
        Get Prydd
      </a>
    </NameShell>
  )
}
