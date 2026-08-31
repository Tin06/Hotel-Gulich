import { NextResponse, type NextRequest } from "next/server";
import { LANGS } from "./lib/i18n";

/**
 * `/` picks a language from the browser and redirects to a real URL, so every
 * language is shareable and indexable instead of hiding behind a query string.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LANGS.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) {
    return NextResponse.next();
  }
  if (pathname !== "/") return NextResponse.next();

  const header = req.headers.get("accept-language") ?? "";
  const wanted = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  const lang = wanted.find((w) => (LANGS as readonly string[]).includes(w.tag))?.tag ?? "en";
  return NextResponse.redirect(new URL(`/${lang}`, req.url));
}

export const config = {
  matcher: ["/((?!_next|fonts|api|.*\\.[\\w]+$).*)"],
};
