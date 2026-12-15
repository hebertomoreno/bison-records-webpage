import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// nikolasmurdock.localhost is the local-dev alias (see `portless alias` in CLAUDE.md).
const NIKOLAS_HOSTS = ["nikolasmurdock.com", "www.nikolasmurdock.com", "nikolasmurdock.localhost"];

export function middleware(request: NextRequest) {
  // ?lang=es|en picks the language for this request (and is remembered in the locale cookie), so a
  // shared link, and the crawler building its preview card, gets that language without a cookie.
  const lang = request.nextUrl.searchParams.get("lang");
  const forced = lang === "es" || lang === "en" ? lang : null;
  if (forced) request.cookies.set("locale", forced);
  const init = forced ? { request: { headers: request.headers } } : undefined;
  const remember = (res: NextResponse) => {
    if (forced) res.cookies.set("locale", forced, { path: "/", maxAge: 31536000 });
    return res;
  };

  // Behind a proxy (portless, Vercel) the original hostname arrives in x-forwarded-host.
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(":")[0];

  if (NIKOLAS_HOSTS.includes(host)) {
    const url = request.nextUrl.clone();
    const { pathname } = url;

    // Rewrite root → artist landing page
    if (pathname === "/") {
      url.pathname = "/artists/nikolas-murdock";
      return remember(NextResponse.rewrite(url, init));
    }

    // Rewrite sub-paths (e.g. /music → /artists/nikolas-murdock/music)
    url.pathname = `/artists/nikolas-murdock${pathname}`;
    return remember(NextResponse.rewrite(url, init));
  }

  return remember(NextResponse.next(init));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|media).*)"],
};
