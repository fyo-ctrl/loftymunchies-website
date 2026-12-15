import Link from "next/link";
import type { Metadata } from "next";
import { SiteFrame } from "@/components/frame";
import { PRICING, PRICING_PATH } from "@/content/pricing";
import type { Locale } from "@/lib/routes";

const SHARE = "https://images.prismic.io/292cbe87/IkuGGAeOqcpXV01Z_lofty-share-1200x630.jpg?auto=compress&fm=jpg&w=1200&h=630&fit=crop";

export function pricingMetadata(locale: Locale): Metadata {
  const c = PRICING[locale];
  const en = PRICING_PATH["en-gb"];
  const pt = PRICING_PATH["pt-pt"];
  return {
    title: { absolute: c.metaTitle },
    description: c.metaDescription,
    robots: { index: true, follow: true },
    alternates: { canonical: PRICING_PATH[locale], languages: { "en-GB": en, "pt-PT": pt, "x-default": en } },
    openGraph: {
      title: c.metaTitle,
      description: c.metaDescription,
      url: PRICING_PATH[locale],
      locale: locale === "pt-pt" ? "pt_PT" : "en_GB",
      alternateLocale: locale === "pt-pt" ? ["en_GB"] : ["pt_PT"],
      images: [{ url: SHARE, width: 1200, height: 630, type: "image/jpeg" }],
    },
  };
}

export function PricingScreen({ locale }: { locale: Locale }) {
  const c = PRICING[locale];
  return (
    <SiteFrame locale={locale} pathname={PRICING_PATH[locale]}>
      <header className="hero simple">
        <div>
          <div className="lbl">{c.eyebrow}</div>
          <h1 className="long">{c.title}</h1>
          <p className="lead">{c.intro}</p>
        </div>
      </header>
      <section className="pricing-grid">
        {c.sections.map((s) => (
          <article key={s.heading}>
            <h2>{s.heading}</h2>
            {s.body.map((p) => <p key={p}>{p}</p>)}
            <Link className="btn p" href={s.cta.href}>{s.cta.label}</Link>
          </article>
        ))}
      </section>
      <section className="pricing-close">
        <h2>{c.closing.heading}</h2>
        <p>{c.closing.body}</p>
        <Link className="tl" href={locale === "pt-pt" ? "/pt/faq" : "/faq"}>{c.closing.contactLabel}</Link>
      </section>
    </SiteFrame>
  );
}
