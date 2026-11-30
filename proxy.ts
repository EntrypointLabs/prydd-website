import { NextResponse, type NextRequest } from "next/server"

import { normalizeReferralCode } from "@/lib/referrals"

const HOST = process.env.PRYDD_NAMES_WEB_HOST ?? "prydd.co"

/** Subdomains that are the site itself, never someone's name. */
const SITE = new Set(["www"])

/** Pages that older invite links point at with `?ref=CODE`. */
const INVITE_ENTRY_PATHS = new Set(["/", "/download"])

/**
 * `tolu.prydd.co` serves the card at `/name/tolu`. Every other host,
 * including the bare domain, passes through untouched, apart from old
 * `?ref=CODE` links, which move to the invite page at `/r/CODE`.
 *
 * Locally, `tolu.localhost:4030` works the same way.
 */
export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase()
  const name = subdomainOf(host)
  if (!name || SITE.has(name)) return inviteRedirect(request) ?? NextResponse.next()

  const url = request.nextUrl.clone()
  // A name only ever has one page; any path on it shows the card.
  url.pathname = `/name/${name}`
  return NextResponse.rewrite(url)
}

function inviteRedirect(request: NextRequest): NextResponse | null {
  if (!INVITE_ENTRY_PATHS.has(request.nextUrl.pathname)) return null
  const code = normalizeReferralCode(request.nextUrl.searchParams.get("ref"))
  if (!code) return null
  const url = request.nextUrl.clone()
  url.pathname = `/r/${code}`
  url.search = ""
  return NextResponse.redirect(url)
}

function subdomainOf(host: string): string | null {
  for (const base of [HOST, "localhost"]) {
    if (host.endsWith(`.${base}`)) {
      const label = host.slice(0, -(base.length + 1))
      return label.includes(".") ? null : label
    }
  }
  return null
}

export const config = {
  // Static files and Next's own assets never belong to a name.
  matcher: ["/((?!_next/|api/|favicon.ico|robots.txt|sitemap.xml|.*\\.[a-z0-9]+$).*)"],
}
