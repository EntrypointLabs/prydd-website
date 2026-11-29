import { NextResponse, type NextRequest } from "next/server"

const HOST = process.env.PRYDD_NAMES_WEB_HOST ?? "prydd.co"

/** Subdomains that are the site itself, never someone's name. */
const SITE = new Set(["www"])

/**
 * `tolu.prydd.co` serves the card at `/name/tolu`. Every other host,
 * including the bare domain, passes through untouched.
 *
 * Locally, `tolu.localhost:4030` works the same way.
 */
export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase()
  const name = subdomainOf(host)
  if (!name || SITE.has(name)) return NextResponse.next()

  const url = request.nextUrl.clone()
  // A name only ever has one page; any path on it shows the card.
  url.pathname = `/name/${name}`
  return NextResponse.rewrite(url)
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
