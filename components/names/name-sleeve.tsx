import type { ReactNode } from "react"
import { UnifrakturMaguntia } from "next/font/google"
import { cn } from "@/lib/utils"
import styles from "./name-sleeve.module.css"

// The name alone is set in blackletter; the link under it stays plain, so the
// spelling is always readable at a glance.
const gothic = UnifrakturMaguntia({ weight: "400", subsets: ["latin"], display: "swap" })

export function Mark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("block aspect-[208/214] bg-current [mask:url(/prydd/mark.svg)_center/contain_no-repeat]", className)}
    />
  )
}

/**
 * A cream card, printed with `title`, held part-way out of a black sleeve
 * that carries `children`. The thumb notch in the sleeve shows the card
 * behind it.
 */
export function NameSleeve({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[380px] pt-[78px] drop-shadow-[0_28px_44px_rgba(0,0,0,0.35)]">
      <div className={cn("absolute inset-x-4 top-0", styles.slot)}>
        <div className={cn("h-[200px] rounded-[18px] bg-[#f6f5f1] px-6 pt-4 text-black", styles.card)}>
          <div className="flex items-start justify-between gap-3">
            <h1
              className={cn(
                gothic.className,
                "min-w-0 leading-none [overflow-wrap:anywhere]",
                title.length <= 12 ? "text-[46px]" : title.length <= 20 ? "text-[34px]" : "text-[26px]",
              )}
            >
              {title}
            </h1>
            <Mark className="mt-1.5 w-4 shrink-0" />
          </div>
        </div>
      </div>
      <div
        className={cn(
          "relative rounded-[22px] bg-[#111] px-6 pt-8 pb-6 text-white [mask-image:radial-gradient(circle_30px_at_50%_0,transparent_29.5px,#000_30px)]",
          styles.sleeve,
        )}
      >
        {children}
      </div>
    </div>
  )
}
