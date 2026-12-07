import "server-only";
import * as prismic from "@prismicio/client";
import { enableAutoPreviews } from "@prismicio/next";
import { draftMode } from "next/headers";
import { PAGE_DOC, seedBrands, seedByType, seedSingleton } from "@/content/seed";
import { documentUrl, type Locale, type PageId } from "@/lib/routes";

const REPOSITORY = "292cbe87";

export const FETCH_LINKS = [
  "brand.name",
  "brand.logo",
  "brand.logo_on_dark",
  "brand.monochrome",
  "brand.category",
  "brand.origin_town",
  "brand.short_description",
  "brand.website",
  "brand.instagram",
  "brand.permission_confirmed",
  "brand.featured",
  "location.name",
  "location.area",
  "location.space_type",
  "location.status",
  "location.geopoint",
  "location.map_label",
  "location.label_x",
  "location.label_y",
  "location.label_align",
  "location.leader_x2",
  "location.leader_y2",
  "location.order",
  "faq_item.question",
  "faq_item.answer",
  "faq_item.category",
  "faq_item.order",
  "testimonial.quote",
  "testimonial.name",
  "testimonial.role",
  "testimonial.company",
  "testimonial.avatar",
  "testimonial.company_logo",
  "testimonial.is_example",
];

export function createClient(preview = false) {
  const client = prismic.createClient(REPOSITORY, {
    fetchOptions: {
      cache: "force-cache",
      next: { tags: ["prismic"] },
    },
  });
  if (preview) enableAutoPreviews({ client });
  return client;
}

async function previewing() {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

type AnyDoc = prismic.PrismicDocument;

function withUrl(doc: AnyDoc): AnyDoc {
  return { ...doc, url: doc.url || documentUrl(doc.type, doc.uid, doc.lang) };
}

export async function loadSingleton(type: "homepage" | "navigation" | "footer" | "settings", locale: Locale): Promise<AnyDoc> {
  try {
    const doc = await createClient(await previewing()).getSingle(type, { lang: locale, fetchLinks: FETCH_LINKS });
    return withUrl(doc);
  } catch {
    return seedSingleton(locale, type);
  }
}

export async function loadByUID(type: "page" | "legal_page" | "brand", uid: string, locale: Locale): Promise<AnyDoc | null> {
  try {
    const doc = await createClient(await previewing()).getByUID(type, uid, { lang: locale, fetchLinks: FETCH_LINKS });
    return withUrl(doc);
  } catch {
    return seedByType(locale, type, uid) ?? null;
  }
}

export async function loadPage(id: PageId, locale: Locale): Promise<AnyDoc> {
  if (id === "home") return loadSingleton("homepage", locale);
  const ref = PAGE_DOC[id];
  const doc = await loadByUID(ref.type, ref.uid, locale);
  if (!doc) throw new Error(`Missing page ${id}`);
  return doc;
}

export async function loadBrand(uid: string, locale: Locale): Promise<AnyDoc | null> {
  return loadByUID("brand", uid, locale);
}

export function fallbackBrands(locale: Locale) {
  return seedBrands(locale);
}
