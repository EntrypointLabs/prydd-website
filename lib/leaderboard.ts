import { z } from "zod"

/**
 * The public referral leaderboard, served by the Prydd backend at
 * GET /referrals/leaderboard. Mirrors `apps/backend/src/referral/dtos.ts` in
 * xend-global.
 */
const LeaderboardSchema = z.object({
  entries: z.array(
    z.object({
      rank: z.number().int().positive(),
      /** Their Prydd Name, or null for anyone who has not chosen one. */
      name: z.string().nullable(),
      referrals: z.number().int().nonnegative(),
    }),
  ),
  generatedAt: z.string(),
})

export type Leaderboard = z.infer<typeof LeaderboardSchema>

/** How long a rendered board is reused before the backend is asked again. */
export const LEADERBOARD_REVALIDATE_SECONDS = 60

/**
 * Null when the backend is not configured or does not answer, so the page can
 * say so instead of failing to render.
 */
export async function fetchLeaderboard(limit = 50): Promise<Leaderboard | null> {
  const base = process.env.PRYDD_API_URL
  if (!base) return null
  try {
    const url = new URL("/referrals/leaderboard", base)
    url.searchParams.set("limit", String(limit))
    const response = await fetch(url, {
      next: { revalidate: LEADERBOARD_REVALIDATE_SECONDS },
    })
    if (!response.ok) return null
    return LeaderboardSchema.parse(await response.json())
  } catch {
    return null
  }
}
