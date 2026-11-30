import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import styles from "./name-sleeve.module.css"

const display = "font-[family-name:var(--font-prydd)] [font-feature-settings:normal]"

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
    <div className="relative w-full max-w-[380px] pt-[136px] drop-shadow-[0_28px_44px_rgba(0,0,0,0.35)]">
      <div className={cn("absolute inset-x-4 top-0", styles.slot)}>
        <div className={cn("h-[220px] rounded-[18px] bg-[#f6f5f1] px-6 pt-6 text-black", styles.card)}>
          <div className="flex items-center justify-between">
            <Mark className="w-5" />
            <span className="text-[11px] tracking-[0.18em] text-black/50 uppercase">Prydd name</span>
          </div>
          <h1
            className={cn(
              display,
              "mt-5 font-bold leading-none tracking-[-0.02em] [overflow-wrap:anywhere]",
              title.length <= 12 ? "text-[38px]" : title.length <= 20 ? "text-[28px]" : "text-xl",
            )}
          >
            {title}
          </h1>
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
