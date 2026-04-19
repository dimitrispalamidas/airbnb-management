import createIntlMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";
import { surfaceForRequest } from "./lib/urls";

const intlMiddleware = createIntlMiddleware(routing);

const LOCALE_PREFIX_RE = /^\/(?:el|en)(?=\/|$)/;
const NAMESPACED_PATH_RE = /^\/(?:el|en)\/(?:marketing|booking)(?:\/|$)/;
const SHARED_PATH_RE = /^\/(?:el|en)\/legal(?:\/|$)/;

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const { response, user } = await updateSession(request);
    const isLogin = pathname.startsWith("/admin/login");
    const isRecover = pathname.startsWith("/admin/recover");
    if (!user && !isLogin && !isRecover) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (user && isLogin) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/dashboard";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return response;
  }

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/_vercel")
  ) {
    return NextResponse.next();
  }

  // The internal namespace folders (/marketing, /booking) are implementation details;
  // they must never be reachable as canonical URLs (would cause duplicate content).
  if (NAMESPACED_PATH_RE.test(pathname)) {
    return new NextResponse(null, { status: 404 });
  }

  // Run i18n middleware first so that:
  //   '/'        -> redirect to '/el'
  //   '/about'   -> redirect to '/el/about'
  //   '/el/...'  -> passthrough (we'll mutate its rewrite header below)
  const intlResponse = intlMiddleware(request);

  const localeMatch = pathname.match(LOCALE_PREFIX_RE);
  if (!localeMatch) {
    return intlResponse;
  }

  // Legal pages are intentionally shared between marketing and booking surfaces
  // (the layout switches header/footer based on host).
  if (SHARED_PATH_RE.test(pathname)) {
    return intlResponse;
  }

  const surface = surfaceForRequest(request.headers.get("host"), pathname);
  const localePrefix = localeMatch[0];
  const rest = pathname.slice(localePrefix.length);
  const rewrittenPath = `${localePrefix}/${surface}${rest}`;

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = rewrittenPath;

  // Override the rewrite target while preserving cookies/headers set by intlMiddleware.
  intlResponse.headers.set("x-middleware-rewrite", rewriteUrl.toString());
  return intlResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
