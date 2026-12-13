import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, locales } from "@/lib/i18n";

// Leitet Besucher ohne Sprachpräfix auf ihre Sprache um:
// zuerst die zuletzt gewählte Sprache (Cookie), dann die Browsersprache, sonst Deutsch.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  if (first && isLocale(first)) return NextResponse.next();

  const cookie = request.cookies.get("lang")?.value;
  let locale = cookie && isLocale(cookie) ? cookie : undefined;

  if (!locale) {
    const accepted = request.headers.get("accept-language") ?? "";
    locale = accepted
      .split(",")
      .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase())
      .find((code) => (locales as readonly string[]).includes(code)) as typeof locale;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${locale ?? defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|kueche|favicon.ico|.*\\..*).*)"],
};
