import { NextResponse, type NextRequest } from "next/server";
import { buildSecurityHeaders } from "@/lib/security/headers";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Root redirect based on remembered cookie or Accept-Language
  if (pathname === "/") {
    const cookieLocale = request.cookies.get("manshoor_locale")?.value;
    const acceptLang = request.headers.get("accept-language") ?? "";
    const detected =
      cookieLocale === "ur" || (!cookieLocale && /\bur\b/i.test(acceptLang))
        ? "ur"
        : "en";
    const url = request.nextUrl.clone();
    url.pathname = `/${detected}`;
    const redirectRes = NextResponse.redirect(url);
    for (const h of buildSecurityHeaders(url.pathname)) {
      redirectRes.headers.set(h.key, h.value);
    }
    return redirectRes;
  }

  const locale = pathname.startsWith("/ur") ? "ur" : "en";
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-manshoor-locale", locale);

  const res = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    res.cookies.set("manshoor_locale", "en", { path: "/", sameSite: "lax" });
  } else if (pathname === "/ur" || pathname.startsWith("/ur/")) {
    res.cookies.set("manshoor_locale", "ur", { path: "/", sameSite: "lax" });
  }

  for (const h of buildSecurityHeaders(pathname)) {
    res.headers.set(h.key, h.value);
  }

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|fonts/).*)"],
};
