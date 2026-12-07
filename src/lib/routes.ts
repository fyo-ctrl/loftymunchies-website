export const LOCALES = ["en-gb", "pt-pt"] as const;
export type Locale = (typeof LOCALES)[number];

export type PageId =
  | "home"
  | "snack-boxes"
  | "vending"
  | "brands"
  | "about"
  | "faq"
  | "thank-you"
  | "not-found"
  | "terms"
  | "privacy"
  | "cookies"
  | "dispute";

export const PATHS: Record<Locale, Record<PageId, string>> = {
  "en-gb": {
    home: "/",
    "snack-boxes": "/snack-boxes",
    vending: "/vending",
    brands: "/brands",
    about: "/about",
    faq: "/faq",
    "thank-you": "/thank-you",
    "not-found": "/404",
    terms: "/terms",
    privacy: "/privacy",
    cookies: "/cookies",
    dispute: "/dispute-resolution",
  },
  "pt-pt": {
    home: "/pt",
    "snack-boxes": "/pt/caixas-de-snacks",
    vending: "/pt/maquinas-de-vending",
    brands: "/pt/marcas",
    about: "/pt/sobre",
    faq: "/pt/faq",
    "thank-you": "/pt/obrigado",
    "not-found": "/pt/404",
    terms: "/pt/termos",
    privacy: "/pt/politica-de-privacidade",
    cookies: "/pt/politica-de-cookies",
    dispute: "/pt/centro-de-arbitragem",
  },
};

export const PAGE_UID: Record<Exclude<PageId, "home">, string> = {
  "snack-boxes": "snack-boxes",
  vending: "vending",
  brands: "brands",
  about: "about",
  faq: "faq",
  "thank-you": "thank-you",
  "not-found": "not-found",
  terms: "terms",
  privacy: "privacy",
  cookies: "cookies",
  dispute: "dispute-resolution",
};

const LEGAL = new Set<PageId>(["terms", "privacy", "cookies", "dispute"]);

export function otherLocale(locale: Locale): Locale {
  return locale === "en-gb" ? "pt-pt" : "en-gb";
}

export function htmlLang(locale: Locale): "en-GB" | "pt-PT" {
  return locale === "pt-pt" ? "pt-PT" : "en-GB";
}

export function brandPath(locale: Locale, uid: string): string {
  return locale === "pt-pt" ? `/pt/marcas/${uid}` : `/brands/${uid}`;
}

export function allPagePaths(): string[] {
  return LOCALES.flatMap((locale) => Object.values(PATHS[locale]));
}

export type Resolved =
  | { kind: "page"; locale: Locale; id: PageId }
  | { kind: "brand"; locale: Locale; uid: string };

export function resolvePath(pathname: string): Resolved | null {
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  for (const locale of LOCALES) {
    for (const [id, href] of Object.entries(PATHS[locale]) as [PageId, string][]) {
      if (href === path) return { kind: "page", locale, id };
    }
    const prefix = locale === "pt-pt" ? "/pt/marcas/" : "/brands/";
    if (path.startsWith(prefix)) {
      const uid = path.slice(prefix.length);
      if (uid && !uid.includes("/")) return { kind: "brand", locale, uid };
    }
  }
  return null;
}

export function pageType(id: PageId): "homepage" | "page" | "legal_page" {
  if (id === "home") return "homepage";
  if (LEGAL.has(id)) return "legal_page";
  return "page";
}

export function documentUrl(type: string, uid: string | null | undefined, lang: string): string {
  const locale: Locale = lang === "pt-pt" ? "pt-pt" : "en-gb";
  if (type === "homepage") return PATHS[locale].home;
  if (type === "brand" && uid) return brandPath(locale, uid);
  const match = (Object.entries(PAGE_UID) as [Exclude<PageId, "home">, string][]).find(([, value]) => value === uid);
  if (match) return PATHS[locale][match[0]];
  return PATHS[locale].home;
}

/**
 * Where a Prismic preview of a document should land. Pages, legal pages, brands and the homepage use their
 * own URL; documents that only appear inside other pages go to the page that shows them.
 */
export function previewUrl(type: string, uid: string | null | undefined, lang: string): string {
  const locale: Locale = lang === "pt-pt" ? "pt-pt" : "en-gb";
  if (type === "faq_item") return PATHS[locale].faq;
  if (type === "location") return `${PATHS[locale].vending}#map`;
  if (type === "brand" && !uid) return PATHS[locale].brands;
  // testimonial, navigation, footer, settings and anything new: the homepage shows them all
  return documentUrl(type, uid, lang);
}
