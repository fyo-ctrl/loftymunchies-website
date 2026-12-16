import { NextResponse, type NextRequest } from "next/server";
import { BRAND_SLUGS } from "@/lib/brand-slugs";
import { allPagePaths, brandPath } from "@/lib/routes";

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

// Every real page path. Anything else (vulnerability scanners probing /wp-login.php, /.env,
// /terraform.tfvars.json ...) is answered with the cached 404 page instead of rendering the catch-all
// route, because each such render wrote a new entry to the KV page cache (15 Dec: ~580 writes in one
// scan hour, against a free limit of 1,000 writes a day).
const KNOWN = new Set<string>([
  ...allPagePaths(),
  ...BRAND_SLUGS.flatMap((uid) => [brandPath("en-gb", uid), brandPath("pt-pt", uid)]),
  "/pricing", "/pt/precos", "/robots.txt", "/sitemap.xml", "/sitemap.md", "/llms.txt", "/slice-simulator",
  "/icon.svg", "/favicon.ico", "/favicon.svg",
]);
const DYNAMIC = /^\/md(\/[a-z0-9\/-]{0,200})?$/;
const CANONICAL_HOST = "loftymunchies.com";

export function middleware(request: NextRequest) {
  const res = NextResponse.next();
  const h = request.headers;
  const { pathname } = request.nextUrl;

  // The old workers.dev address: send people and crawlers to the real domain, path and query kept.
  // (/api and /_next are outside the matcher, so webhooks and assets on that host keep working.)
  const host = (h.get("host") || "").toLowerCase();
  if (host.endsWith(".workers.dev") && (request.method === "GET" || request.method === "HEAD")) {
    return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${request.nextUrl.search}`, 301);
  }

  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (!KNOWN.has(path) && !DYNAMIC.test(path) && !path.startsWith("/_next/")) {
    const url = request.nextUrl.clone();
    url.pathname = path === "/pt" || path.startsWith("/pt/") ? "/pt/404" : "/404";
    url.search = "";
    return NextResponse.rewrite(url, { status: 404, headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } });
  }

  const redirectable =
    request.method === "GET" &&
    pathname === "/" &&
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

// Everything except Next's own assets, image optimiser and API routes (forms, revalidate webhook, preview).
export const config = { matcher: ["/((?!_next/static|_next/image|_next/data|api/).*)"] };
