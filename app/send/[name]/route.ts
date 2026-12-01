import { NextResponse, type NextRequest } from "next/server"

import { IOS_TESTFLIGHT_URL } from "@/lib/app-links"

/**
 * `prydd.co/send/<name>` opens Prydd's Send on the amount step when the app
 * is installed (see `public/.well-known`), so a request only reaches here from
 * someone without it. The app is iPhone-only for now: iPhones go straight to
 * TestFlight, everything else to the download page.
 */
export function GET(request: NextRequest) {
  const iPhone = /iPhone|iPad|iPod/i.test(request.headers.get("user-agent") ?? "")
  return NextResponse.redirect(iPhone ? IOS_TESTFLIGHT_URL : new URL("/download", request.url), 302)
}
