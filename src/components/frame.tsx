import type { Metadata } from "next";
import { SliceZone } from "@prismicio/react";
import type { PrismicDocument } from "@prismicio/client";
import { Analytics } from "@/components/forms";
import { Footer, Header, WhatsApp } from "@/components/chrome";
import { hrefFrom } from "@/components/rich";
import { components } from "../../slices";
import { TestimonialGroup, type SiteContext } from "@/components/slices";
import { loadPage, loadSingleton, loadBrand } from "@/lib/content";
import { brandPath, htmlLang, otherLocale, PATHS, resolvePath, type Locale, type PageId } from "@/lib/routes";
import { notFound } from "next/navigation";
import { jsonLdString, schemaFor } from "@/lib/schema";
import { PRICING_PATH } from "@/content/pricing";

function text(value: unknown, fallback = "") {
  return typeof value === "string" && value ? value : fallback;
}

function linkHref(value: unknown, locale: Locale) {
  if (!value || typeof value !== "object" || !("link_type" in value)) return "";
  return hrefFrom(value as never, locale);
}

export function siteContext(locale: Locale, settings: PrismicDocument): SiteContext {
  const data = settings.data as Record<string, unknown>;
  const number = text(data.whatsapp_number, "351936428283").replace(/\D/g, "");
  const message = text(data.whatsapp_message, locale === "pt-pt"
    ? "Olá Lofty, gostava de saber mais sobre snacks saudáveis para o meu local de trabalho."
    : "Hello Lofty, I would like to know more about healthy snacks for my workplace.");
  return {
    locale,
    email: text(data.email, "hello@loftymunchies.com"),
    whatsapp: `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
    portalId: text(data.hubspot_portal_id) || process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID || "",
    region: text(data.hubspot_region) || process.env.NEXT_PUBLIC_HUBSPOT_REGION || "eu1",
    forms: {
      snackbox: text(data.hubspot_form_snackbox) || process.env.NEXT_PUBLIC_HUBSPOT_FORM_SNACKBOX || "",
      vending: text(data.hubspot_form_vending) || process.env.NEXT_PUBLIC_HUBSPOT_FORM_VENDING || "",
      contact: text(data.hubspot_form_contact) || process.env.NEXT_PUBLIC_HUBSPOT_FORM_CONTACT || "",
    },
  };
}

export function alternateFor(pathname: string): string {
  if (pathname === PRICING_PATH["en-gb"]) return PRICING_PATH["pt-pt"];
  if (pathname === PRICING_PATH["pt-pt"]) return PRICING_PATH["en-gb"];
  const resolved = resolvePath(pathname);
  if (!resolved) return pathname.startsWith("/pt") ? pathname.replace(/^\/pt/, "") || "/" : `/pt${pathname === "/" ? "" : pathname}`;
  const other = otherLocale(resolved.locale);
  if (resolved.kind === "brand") return brandPath(other, resolved.uid);
  return PATHS[other][resolved.id];
}

export async function SiteFrame({ locale, pathname, children }: { locale: Locale; pathname: string; children: React.ReactNode }) {
  const [navigation, footer, settings] = await Promise.all([
    loadSingleton("navigation", locale),
    loadSingleton("footer", locale),
    loadSingleton("settings", locale),
  ]);
  const nav = navigation.data as Record<string, unknown>;
  const foot = footer.data as Record<string, unknown>;
  const ctx = siteContext(locale, settings);
  const links = Array.isArray(nav.links) ? nav.links as Record<string, unknown>[] : [];
  const legal = Array.isArray(foot.links) ? foot.links as Record<string, unknown>[] : [];
  const instagram = linkHref(foot.instagram, locale);
  const linkedin = linkHref(foot.linkedin, locale);
  return (
    <div className="wrap">
      <Header
        locale={locale}
        homeHref={PATHS[locale].home}
        links={links.map((item) => {
          const href = linkHref(item.link, locale);
          return { label: text(item.label), href, current: href === pathname };
        })}
        quoteLabel={text(nav.quote_label, locale === "pt-pt" ? "Pedir orçamento" : "Get a quote")}
        snackLabel={text(nav.snack_label)}
        snackHref={linkHref(nav.snack_link, locale)}
        vendingLabel={text(nav.vending_label)}
        vendingHref={linkHref(nav.vending_link, locale)}
        alternateHref={alternateFor(pathname)}
      />
      <main lang={htmlLang(locale)}>{children}</main>
      <Footer
        copyright={text(foot.copyright).replace("2026", String(new Date().getFullYear()))}
        entity={text(foot.entity)}
        links={legal.map((item) => ({ label: text(item.label), href: linkHref(item.link, locale) }))}
        complaintsLabel={text(foot.complaints_label)}
        complaintsHref={linkHref(foot.complaints_link, locale)}
        notice={Array.isArray(foot.notice) && (foot.notice as { text?: string }[]).some((block) => typeof block?.text === "string" && block.text.trim()) ? (foot.notice as never) : null}
        cookieLabel={text(foot.cookie_settings_label, "Cookie settings")}
        instagram={instagram}
        linkedin={linkedin}
      />
      <WhatsApp href={ctx.whatsapp} label="WhatsApp" />
      <Analytics />
    </div>
  );
}

// Two or more "single" Testimonial slices in a row render as one side-by-side group (stacked on mobile).
type RawSlice = { id?: string; slice_type?: string; variation?: string; primary?: Record<string, unknown>; items?: unknown[] };
function pairTestimonials(slices: unknown[]): unknown[] {
  const isSingle = (s: unknown) => (s as RawSlice)?.slice_type === "testimonial" && (s as RawSlice)?.variation !== "carousel";
  const out: unknown[] = [];
  for (const slice of slices) {
    const prev = out[out.length - 1] as RawSlice | undefined;
    if (isSingle(slice) && prev?.slice_type === "testimonial_group") {
      prev.items!.push(slice);
      continue;
    }
    if (isSingle(slice) && prev && isSingle(prev)) {
      out[out.length - 1] = { id: `${prev.id || "t"}-group`, slice_type: "testimonial_group", slice_label: null, variation: "default", version: "1", primary: {}, items: [prev, slice] };
      continue;
    }
    out.push(slice);
  }
  return out;
}

export async function renderDocument(doc: PrismicDocument, locale: Locale) {
  const settings = await loadSingleton("settings", locale);
  const slices = pairTestimonials((doc.data as { slices?: unknown[] }).slices ?? []);
  return <SliceZone slices={slices as never} components={{ ...components, testimonial_group: TestimonialGroup }} context={siteContext(locale, settings)} />;
}

export function metadataFor(doc: PrismicDocument, locale: Locale, pathname: string): Metadata {
  const data = doc.data as Record<string, unknown>;
  const resolved = resolvePath(pathname);
  const en = resolved?.kind === "brand" ? brandPath("en-gb", resolved.uid) : resolved?.kind === "page" ? PATHS["en-gb"][resolved.id] : pathname;
  const pt = resolved?.kind === "brand" ? brandPath("pt-pt", resolved.uid) : resolved?.kind === "page" ? PATHS["pt-pt"][resolved.id] : `/pt${pathname === "/" ? "" : pathname}`;
  const image = shareImage(data.og_image && typeof data.og_image === "object" && "url" in data.og_image && typeof data.og_image.url === "string" ? data.og_image.url : "");
  const title = text(data.meta_title, "Lofty");
  const description = text(data.meta_description);
  return {
    title: { absolute: title },
    description,
    robots: data.noindex ? { index: false, follow: false } : { index: true, follow: true },
    alternates: {
      canonical: pathname,
      languages: { "en-GB": en, "pt-PT": pt, "x-default": en },
    },
    openGraph: {
      title,
      description,
      url: pathname,
      locale: locale === "pt-pt" ? "pt_PT" : "en_GB",
      alternateLocale: locale === "pt-pt" ? ["en_GB"] : ["pt_PT"],
      images: [{ url: image, width: 1200, height: 630, type: "image/jpeg" }],
    },
  };
}

// Share previews (WhatsApp, LinkedIn, iMessage) need a JPG/PNG: Prismic's auto=format serves WebP/AVIF
// to clients that accept it, which some link scrapers can't show. Force a 1200x630 JPG.
export function shareImage(url: string): string {
  if (!url) return "/images/lofty-share-1200x630.jpg";
  try {
    const u = new URL(url);
    if (u.hostname !== "images.prismic.io") return url;
    u.search = "";
    u.searchParams.set("auto", "compress");
    u.searchParams.set("fm", "jpg");
    u.searchParams.set("w", "1200");
    u.searchParams.set("h", "630");
    u.searchParams.set("fit", "crop");
    return u.toString();
  } catch {
    return "/images/lofty-share-1200x630.jpg";
  }
}

export async function PageScreen({ locale, pathname }: { locale: Locale; pathname: string }) {
  const resolved = resolvePath(pathname);
  if (!resolved || resolved.locale !== locale) notFound();
  if (resolved.kind === "brand") {
    const brand = await loadBrand(resolved.uid, locale);
    if (!brand || (brand.data as { permission_confirmed?: boolean }).permission_confirmed === false) notFound();
    const data = brand.data as Record<string, unknown>;
    const logo = data.logo && typeof data.logo === "object" && "url" in data.logo ? data.logo as { url?: string; alt?: string } : null;
    return (
      <SiteFrame locale={locale} pathname={pathname}>
        <header className="hero simple">
          <div className="brand-hero">
            {logo?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo.url} alt={text(data.name)} style={{ maxWidth: 280, margin: "24px 0" }} />
            ) : null}
            <div>
              <div className="lbl">{locale === "pt-pt" ? "Marca" : "Brand"}</div>
              <h1>{text(data.name)}</h1>
              <p className="lead">{Array.isArray(data.short_description) ? (data.short_description as { text?: string }[]).map((block) => block.text).join(" ") : ""}</p>
              <div className="ctas">
                <a className="btn p" href={PATHS[locale]["snack-boxes"]}>{locale === "pt-pt" ? "Pedir uma caixa" : "Request a box"}</a>
              </div>
            </div>
          </div>
        </header>
      </SiteFrame>
    );
  }
  const doc = await loadPage(resolved.id, locale);
  const schema = schemaFor(resolved.id, locale, doc, pathname);
  return (
    <SiteFrame locale={locale} pathname={pathname}>
      {await renderDocument(doc, locale)}
      {schema ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(schema) }} /> : null}
    </SiteFrame>
  );
}

export async function metadataFromPath(locale: Locale, pathname: string): Promise<Metadata> {
  const resolved = resolvePath(pathname);
  if (!resolved) return { title: "Lofty" };
  if (resolved.kind === "brand") {
    const brand = await loadBrand(resolved.uid, locale);
    if (!brand) return { title: "Lofty" };
    const fake = { ...brand, data: { ...(brand.data as object), meta_title: (brand.data as { name?: string }).name, meta_description: "", noindex: false, og_image: (brand.data as { logo?: unknown }).logo } } as PrismicDocument;
    return metadataFor(fake, locale, pathname);
  }
  const doc = await loadPage(resolved.id as PageId, locale);
  return metadataFor(doc, locale, pathname);
}

export function pathFromSlug(locale: Locale, slug?: string[]) {
  const parts = (slug ?? []).filter(Boolean);
  if (locale === "pt-pt") return parts.length ? `/pt/${parts.join("/")}` : "/pt";
  return parts.length ? `/${parts.join("/")}` : "/";
}
