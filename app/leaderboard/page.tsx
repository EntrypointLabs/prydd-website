import type { Metadata } from "next"

import { Navbar } from "@/components/navbar"
import { SiteFooter } from "@/components/prydd/site-footer"
import { fetchLeaderboard } from "@/lib/leaderboard"
import { NAMES_HOST } from "@/lib/names"

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "The people bringing the most friends to Prydd.",
  alternates: { canonical: "/leaderboard" },
}

// Next reads segment config statically, so this must be a literal; keep it in step with LEADERBOARD_REVALIDATE_SECONDS.
export const revalidate = 60

export default async function LeaderboardPage() {
  const board = await fetchLeaderboard(50)

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex-1 max-w-3xl w-full mx-auto px-5 md:px-8 pt-32 pb-24">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-foreground">
          Leaderboard
        </h1>
        <p className="mt-4 text-base text-muted-foreground">
          Who&apos;s bringing the most friends to Prydd. Share your code from
          Settings in the app to climb.
        </p>

        {board === null ? (
          <p className="mt-10 text-sm text-muted-foreground">
            The leaderboard isn&apos;t available right now. Check back soon.
          </p>
        ) : board.entries.length === 0 ? (
          <p className="mt-10 text-sm text-muted-foreground">
            Nobody&apos;s on the board yet. Invite a friend and be first.
          </p>
        ) : (
          <ol className="mt-10 divide-y divide-border border-y border-border">
            {board.entries.map((entry, index) => (
              <li
                key={entry.name ?? `anonymous-${index}`}
                className="flex items-center justify-between gap-6 py-4"
              >
                <span className="flex items-center gap-5">
                  <span className="w-8 text-right text-sm tabular-nums text-muted-foreground">
                    {entry.rank}
                  </span>
                  {entry.name ? (
                    <a
                      href={`https://${entry.name}.${NAMES_HOST}`}
                      className="text-base font-medium text-foreground underline-offset-4 hover:underline"
                    >
                      {entry.name}
                    </a>
                  ) : (
                    <span className="text-base text-muted-foreground">Anonymous</span>
                  )}
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {entry.referrals === 1
                    ? "1 friend"
                    : `${entry.referrals} friends`}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <SiteFooter />
    </main>
  )
}
