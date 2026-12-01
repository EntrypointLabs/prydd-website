import "server-only"
import { z } from "zod"

/**
 * Prydd Names: `tolu.prydd.co` is the web card for the name `tolu`.
 *
 * The card asks the Prydd backend, which knows whether a name is kept by
 * Prydd or also minted on-chain as `tolu.prydd.sns`, so the address shown is
 * exactly where a Send to `tolu` in the app lands.
 */

/** The host names live under: `<name>.prydd.co`. */
export const NAMES_HOST = process.env.PRYDD_NAMES_WEB_HOST ?? "prydd.co"

/**
 * A Prydd Name as the backend allows it: 3 to 20 lowercase letters, digits
 * and single hyphens, never at either end.
 */
const LABEL = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MIN_LENGTH = 3
const MAX_LENGTH = 20

/** How long a card is reused before the backend is asked again. */
export const NAME_REVALIDATE_SECONDS = 60

const PryddNameSchema = z.object({
  name: z.string(),
  snsName: z.string().nullable(),
  url: z.string(),
  address: z.string(),
})
export type PryddName = z.infer<typeof PryddNameSchema>

export function isNameLabel(value: string): boolean {
  return value.length >= MIN_LENGTH && value.length <= MAX_LENGTH && LABEL.test(value)
}

/**
 * Null when the name does not exist, is not a valid label, or the backend
 * cannot be reached. The page treats all three the same: there is no card.
 */
export async function resolvePryddName(input: string): Promise<PryddName | null> {
  const name = input.toLowerCase()
  const base = process.env.PRYDD_API_URL
  if (!isNameLabel(name) || !base) return null
  try {
    const response = await fetch(new URL(`/names/${encodeURIComponent(name)}`, base), {
      next: { revalidate: NAME_REVALIDATE_SECONDS },
    })
    if (!response.ok) return null
    return PryddNameSchema.parse(await response.json())
  } catch {
    return null
  }
}
