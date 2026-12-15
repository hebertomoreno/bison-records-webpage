import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// nikolasmurdock.localhost is the local-dev alias (see `portless alias` in CLAUDE.md).
const NIKOLAS_HOSTS = ["nikolasmurdock.com", "www.nikolasmurdock.com", "nikolasmurdock.localhost"];

export function middleware(request: NextRequest) {
  // Behind a proxy (portless, Vercel) the original hostname arrives in x-forwarded-host.
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(":")[0];

  if (NIKOLAS_HOSTS.includes(host)) {
    const url = request.nextUrl.clone();
    const { pathname } = url;

    // Rewrite root → artist landing page
    if (pathname === "/") {
      url.pathname = "/artists/nikolas-murdock";
      return NextResponse.rewrite(url);
    }

    // Rewrite sub-paths (e.g. /music → /artists/nikolas-murdock/music)
    url.pathname = `/artists/nikolas-murdock${pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|media).*)"],
};
