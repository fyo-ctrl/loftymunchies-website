import { NextResponse, type NextRequest } from "next/server";

// Browser-language redirect for the English home page only.
// "/" with no saved choice and Portuguese as the top Accept-Language goes to "/pt" (302, query kept).
// The saved choice lives in the lofty_lang cookie, set by the EN / PT switcher.
const LANG_COOKIE = "lofty_lang";
const BOT = /bot|crawl|spider|preview|slurp|facebookexternalhit|embedly|whatsapp|telegram|discord|lighthouse|headless/i;

function topLanguage(header: string | null): string | null {
  if (!header) return null;
  let best: { tag: string; q: number } | null = null;
  for (const part of header.split(",")) {
    const [rawTag, ...params] = part.trim().split(";");
    const tag = rawTag.trim().toLowerCase();
    if (!tag || tag === "*") continue;
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
    if (Number.isNaN(q) || q <= 0) continue;
    if (!best || q > best.q) best = { tag, q }; // ties keep the first listed
  }
  return best ? best.tag : null;
}

export function middleware(request: NextRequest) {
  const res = NextResponse.next();
  const h = request.headers;
  const redirectable =
    request.method === "GET" &&
    request.nextUrl.pathname === "/" &&
    !request.cookies.has(LANG_COOKIE) &&
    !BOT.test(h.get("user-agent") || "") &&
    !(h.get("accept") || "").includes("text/markdown") &&
    // only real page loads: client-side navigations and prefetches (RSC fetches, sec-fetch-dest "empty") never redirect.
    // Next strips its own rsc headers before middleware sees them, so sec-fetch-dest is the reliable signal.
    (!h.has("sec-fetch-dest") || h.get("sec-fetch-dest") === "document") &&
    !h.has("rsc") &&
    !h.has("next-router-prefetch") &&
    !h.has("next-router-state-tree") &&
    !request.nextUrl.searchParams.has("_rsc") &&
    (h.get("purpose") || h.get("sec-purpose") || "").indexOf("prefetch") === -1;
  if (redirectable) {
    const lang = topLanguage(h.get("accept-language"));
    if (lang && (lang === "pt" || lang.startsWith("pt-"))) {
      const url = request.nextUrl.clone();
      url.pathname = "/pt";
      const redirect = NextResponse.redirect(url, 302);
      redirect.headers.set("Vary", "Accept, Accept-Language, Cookie");
      redirect.headers.set("Cache-Control", "private, no-store");
      return redirect;
    }
  }
  return res;
}

export const config = { matcher: ["/"] };
