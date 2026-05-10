import createIntlMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";

const intlMiddleware = createIntlMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Admin surface: gated by Supabase auth, no i18n.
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

  // 2. Skip API and Next internals — let them through untouched.
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/_vercel")
  ) {
    return NextResponse.next();
  }

  // 3. Public surface: just run i18n. Route groups in app/[locale]/(marketing)
  //    and app/[locale]/(booking) handle layout switching at the file-system
  //    level and do not appear in URLs, so no rewrites are required.
  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
