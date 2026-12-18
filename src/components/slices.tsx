import type { LinkField, RichTextField } from "@prismicio/client";
import Link from "next/link";
import { BrandGrid, type BrandCard } from "@/components/brand-grid";
import { Logo } from "@/components/chrome";
import { LeadForm } from "@/components/forms";
import { isUpcoming, LisbonMap, type MapLocation } from "@/components/map-view";
import { hrefFrom, Rich, textOf } from "@/components/rich";
import type { CSSProperties } from "react";
import { logoBox, ROW_LOGO } from "@/lib/logo";
import { PATHS, brandPath, type Locale } from "@/lib/routes";

export type SiteContext = {
  locale: Locale;
  email: string;
  whatsapp: string;
  portalId: string;
  region: string;
  forms: { snackbox: string; vending: string; contact: string };
};

type SliceLike = {
  id: string;
  slice_type: string;
  variation: string;
  primary: Record<string, unknown>;
  items: unknown[];
};

type Props = { slice: SliceLike; context?: SiteContext };

const FALLBACK: SiteContext = {
  locale: "en-gb",
  email: "hello@loftymunchies.com",
  whatsapp: "https://wa.me/351936428283",
  portalId: "",
  region: "eu1",
  forms: { snackbox: "", vending: "", contact: "" },
};

/* The slice simulator (Page Builder live previews) passes an empty context object, so fill every gap. */
function site(context?: Partial<SiteContext>): SiteContext {
  const ctx = context ?? {};
  return {
    ...FALLBACK,
    ...ctx,
    locale: ctx.locale === "pt-pt" ? "pt-pt" : "en-gb",
    forms: { ...FALLBACK.forms, ...(ctx.forms ?? {}) },
  };
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function num(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

function bool(value: unknown): boolean {
  return value === true;
}

function rows(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object");
}

function rich(value: unknown): RichTextField | null {
  return Array.isArray(value) ? (value as RichTextField) : null;
}

function linkField(value: unknown): LinkField | null {
  return value && typeof value === "object" && "link_type" in value ? (value as LinkField) : null;
}

function picture(value: unknown): { url: string; alt: string; width: number; height: number } | null {
  if (!value || typeof value !== "object" || !("url" in value) || typeof value.url !== "string" || !value.url) return null;
  const dimensions = "dimensions" in value && value.dimensions && typeof value.dimensions === "object" ? value.dimensions as { width?: number; height?: number } : {};
  return {
    url: value.url,
    alt: "alt" in value && typeof value.alt === "string" ? value.alt : "",
    width: dimensions.width || 1200,
    height: dimensions.height || 800,
  };
}

function linked(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") return null;
  const field = value as { isBroken?: boolean; data?: unknown; uid?: string };
  if (field.isBroken || !field.data || typeof field.data !== "object") return null;
  return { uid: field.uid, ...(field.data as Record<string, unknown>) };
}

function Cta({ label, href, className }: { label: string; href: string; className: string }) {
  if (!label || !href) return null;
  if (href.startsWith("/")) return <Link className={className} href={href}>{label}</Link>;
  return <a className={className} href={href}>{label}</a>;
}

function Tile({ data }: { data: Record<string, unknown> }) {
  const logo = picture(data.logo);
  if (!logo) return null;
  const name = str(data.name);
  const box = logoBox(logo.width, logo.height, ROW_LOGO);
  const size = { width: box.width, height: box.height, "--lw": box.width, "--lh": box.height } as CSSProperties;
  if (bool(data.logo_on_dark)) {
    return (
      <div className="tile" style={{ background: "var(--purple)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo.url} alt={name} style={size} />
      </div>
    );
  }
  if (!bool(data.monochrome)) {
    return (
      <div className="tile">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo.url} alt={name} style={{ ...size, filter: "grayscale(1) contrast(1.1)", opacity: 0.75 }} />
      </div>
    );
  }
  return (
    <div className="tile">
      <span className="lm" role="img" aria-label={name} style={{ ...size, WebkitMaskImage: `url(${logo.url})`, maskImage: `url(${logo.url})` }} />
    </div>
  );
}

function BrandTrack({ brands }: { brands: Record<string, unknown>[] }) {
  const tiles = brands
    .map((item) => linked(item.brand))
    .filter((brand): brand is Record<string, unknown> => brand != null && brand.permission_confirmed !== false);
  const row = [...tiles, ...tiles];
  return (
    <div className="track" style={{ gap: 16 }}>
      {row.map((brand, index) => <Tile key={`${str(brand.uid)}-${index}`} data={brand} />)}
    </div>
  );
}

function titleLength(value: unknown): number {
  if (!Array.isArray(value)) return 0;
  return value.reduce((total: number, block: unknown) => total + (block && typeof block === "object" && "text" in block && typeof block.text === "string" ? block.text.length : 0), 0);
}

/* transparent cutouts get a taller slot so the machine reads at the size of the headline block; "photo" opts out */
function heroCutout(style: unknown, url: string): boolean {
  const value = str(style);
  if (value === "cutout") return true;
  if (value === "photo") return false;
  return /cutout/i.test(url);
}

export function Hero({ slice, context }: Props) {
  const primary = slice.primary;
  const locale = site(context).locale;
  const photo = picture(primary.image);
  const checks = rows(primary.checks);
  const badges = rows(primary.badges);
  return (
    <header className={`hero ${slice.variation === "simple" ? "simple" : ""} ${slice.variation === "imageRight" ? "image-right" : ""}`}>
      <div>
        {str(primary.eyebrow) ? <div className="lbl">{str(primary.eyebrow)}</div> : null}
        <h1 className={titleLength(primary.title) > 44 ? "long" : undefined}><Rich field={rich(primary.title)} /></h1>
        <Rich field={rich(primary.body)} className="lead" />
        <div className="ctas">
          <Cta className="btn p" label={str(primary.primary_label)} href={hrefFrom(linkField(primary.primary_link), locale)} />
          <Cta className="btn l" label={str(primary.secondary_label)} href={hrefFrom(linkField(primary.secondary_link), locale)} />
        </div>
        {checks.length ? (
          <div className="choice">
            {checks.map((item) => (
              <span key={str(item.text)}><b>✓</b>{str(item.text)}</span>
            ))}
          </div>
        ) : null}
      </div>
      {slice.variation === "homeVisual" && photo ? (
        <div className="vis">
          <div className="orb" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="m" src={photo.url} alt={photo.alt} />
          {badges[0] ? <div className="note n1"><b>{str(badges[0].title)}</b>{str(badges[0].text)}</div> : null}
          {badges[1] ? (
            <div className="note n2">
              <b>{str(badges[1].title)}</b>
              {str(badges[1].text)} {bool(badges[1].is_example) ? <span className="example">{site(context).locale === "pt-pt" ? "exemplo" : "example"}</span> : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {slice.variation === "imageRight" && photo ? (
        <div className={`vis ${heroCutout(primary.image_style, photo.url) ? "cut" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="photo" src={photo.url} alt={photo.alt} />
        </div>
      ) : null}
    </header>
  );
}

export function ProofStrip({ slice }: Props) {
  const logos = rows(slice.primary.logos);
  const stats = rows(slice.primary.stats);
  const example = str(slice.primary.example_label) || "example";
  return (
    <div className="proof">
      {str(slice.primary.label) ? <span className="lbl" style={{ color: "var(--soft)" }}>{str(slice.primary.label)}</span> : <span />}
      {logos.length ? (
        <div className="logos">
          {logos.map((item) => {
            const logo = picture(item.logo);
            if (!logo) return null;
            const height = num(item.height);
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={str(item.name)} src={logo.url} alt={str(item.name) || logo.alt} style={height ? { height } : undefined} />
            );
          })}
        </div>
      ) : <span />}
      {stats.length ? (
        <div className="stats">
          {stats.map((item) => (
            <div className="stat" key={`${str(item.value)}-${str(item.label)}`}>
              {str(item.value)}
              <small>
                {str(item.label)}
                {bool(item.is_example) ? <span className="example">{example}</span> : null}
              </small>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ClaimMarquee({ slice }: Props) {
  const items = rows(slice.primary.items);
  const loop = [...items, ...items];
  return (
    <div className={`mq marquee ${slice.variation === "onColour" ? "on" : ""}`}>
      <div className="track" style={{ gap: 56 }}>
        {loop.map((item, index) => (
          <span key={`${str(item.text)}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: 56 }}>
            {str(item.text)}
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}

function Panel({ panel, locale }: { panel: Record<string, unknown>; locale: Locale }) {
  const photo = picture(panel.image);
  const cut = str(panel.image_style) === "cutout";
  return (
    <div className="oc">
      <div className={`img ${cut ? "cut" : ""}`}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.url} alt={photo.alt} style={cut ? undefined : { objectPosition: "50% 45%" }} />
        ) : null}
        {str(panel.tag) ? <span className="tagx">{str(panel.tag)}</span> : null}
      </div>
      <div className="meta">
        <h3>{str(panel.title)}</h3>
        <Rich field={rich(panel.body)} />
        <Rich field={rich(panel.bullets)} />
        <div className="row">
          <Cta className="btn p" label={str(panel.primary_label)} href={hrefFrom(linkField(panel.primary_link), locale)} />
          <Cta className="tl" label={str(panel.secondary_label)} href={hrefFrom(linkField(panel.secondary_link), locale)} />
        </div>
      </div>
    </div>
  );
}

export function OfferPanels({ slice, context }: Props) {
  const locale = site(context).locale;
  const panels = rows(slice.primary.panels);
  if (slice.variation === "single") {
    const panel = panels[0];
    if (!panel) return null;
    return (
      <section>
        <div className="offer-single">
          <Panel panel={panel} locale={locale} />
        </div>
      </section>
    );
  }
  return (
    <section className="offers">
      <div className="split">
        <div>
          {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
          <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        </div>
        <Rich field={rich(slice.primary.intro)} className="sub" />
      </div>
      <div className="grid">
        {panels.map((panel) => <Panel key={str(panel.title)} panel={panel} locale={locale} />)}
      </div>
    </section>
  );
}

export function BrandWall({ slice, context }: Props) {
  const locale = site(context).locale;
  if (slice.variation === "grid") {
    const cards: BrandCard[] = rows(slice.primary.brands).flatMap((item) => {
      const data = linked(item.brand);
      if (!data || data.permission_confirmed === false) return [];
      const logo = picture(data.logo);
      if (!logo) return [];
      const uid = str(data.uid);
      return [{
        uid,
        name: str(data.name),
        href: brandPath(locale, uid),
        logo: logo.url,
        alt: str(data.name),
        category: str(data.category),
        text: textOf(rich(data.short_description)),
        town: str(data.origin_town),
        dark: bool(data.logo_on_dark),
        mono: bool(data.monochrome),
        width: logo.width,
        height: logo.height,
      }];
    });
    return (
      <section className="brands">
        <div className="split">
          <div>
            {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
            <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
          </div>
          <Rich field={rich(slice.primary.intro)} className="sub" />
        </div>
        <BrandGrid brands={cards} locale={locale} />
      </section>
    );
  }
  return (
    <section className="brands">
      <div className="split">
        <div>
          {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
          <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        </div>
        <Rich field={rich(slice.primary.intro)} className="sub" />
      </div>
      <div className="trow r1 marquee"><BrandTrack brands={rows(slice.primary.row_one)} /></div>
      <div className="trow r2 marquee"><BrandTrack brands={rows(slice.primary.row_two)} /></div>
      <div className="bfoot">
        <span>{str(slice.primary.footer_note)}</span>
        <Cta className="tl" label={str(slice.primary.cta_label)} href={hrefFrom(linkField(slice.primary.cta_link), locale)} />
      </div>
    </section>
  );
}

export function ClaimGrid({ slice }: Props) {
  const items = rows(slice.primary.items);
  return (
    <section className={`claims ${slice.variation === "three" ? "three" : ""}`}>
      {items.map((item) => (
        <div className="claim" key={str(item.title)}>
          <div className="seal" style={{ background: `var(--${str(item.color) || "orange"})` }}><i /></div>
          <h4>{str(item.title)}</h4>
          <p>{str(item.text)}</p>
        </div>
      ))}
    </section>
  );
}

export function HowItWorks({ slice }: Props) {
  const steps = rows(slice.primary.steps);
  return (
    <section>
      <div className="split">
        <div>
          {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
          <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        </div>
        <Rich field={rich(slice.primary.intro)} className="sub" />
      </div>
      <div className={`steps ${slice.variation === "vertical" ? "vertical" : ""}`}>
        {steps.map((step) => (
          <article className="step" key={str(step.number)}>
            <div className="n">{str(step.number)}</div>
            <div>
              <h3>{str(step.title)}</h3>
              <p>{str(step.text)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PlanFeatures({ slice, context }: Props) {
  const locale = site(context).locale;
  return (
    <section>
      {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
      <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
      <Rich field={rich(slice.primary.intro)} className="sub" />
      <div className="plan-grid">
        {rows(slice.primary.features).map((feature) => (
          <article className="plan-card" key={str(feature.title)}>
            <h3>{str(feature.title)}</h3>
            <p>{str(feature.text)}</p>
          </article>
        ))}
      </div>
      {str(slice.primary.note) ? <p className="plan-note">{str(slice.primary.note)}</p> : null}
      <div className="ctas">
        <Cta className="btn p" label={str(slice.primary.cta_label)} href={hrefFrom(linkField(slice.primary.cta_link), locale)} />
      </div>
    </section>
  );
}

export function Testimonial({ slice }: Props) {
  if (slice.variation === "carousel") {
    const quotes = rows(slice.primary.items).map((item) => linked(item.testimonial)).filter((item): item is Record<string, unknown> => Boolean(item && str(item?.quote)));
    const real = quotes.filter((item) => item.is_example !== true);
    const shown = real.length ? real : [];
    if (!shown.length) return null;
    const item = shown[0];
    return <Quote quote={str(item.quote)} name={str(item.name)} company={str(item.company)} avatar={picture(item.avatar)} logo={picture(item.company_logo)} example={false} label="" />;
  }
  const quote = str(slice.primary.quote).trim();
  if (!quote) return null;
  if (bool(slice.primary.is_example) && !str(slice.primary.example_label)) return null;
  return (
    <Quote
      quote={quote}
      name={str(slice.primary.name)}
      company={str(slice.primary.company)}
      avatar={picture(slice.primary.avatar)}
      logo={picture(slice.primary.company_logo)}
      example={bool(slice.primary.is_example)}
      label={str(slice.primary.example_label)}
    />
  );
}

// Not a Prismic slice: frame.tsx groups consecutive single Testimonial slices into this wrapper.
export function TestimonialGroup({ slice, context }: Props) {
  const items = (slice.items || []) as SliceLike[];
  return (
    <div className="testi-group">
      {items.map((item) => <Testimonial key={item.id} slice={item} context={context} />)}
    </div>
  );
}

type Pic = ReturnType<typeof picture>;

function Quote({ quote, name, company, avatar, logo, example, label }: { quote: string; name: string; company: string; avatar?: Pic; logo?: Pic; example: boolean; label: string }) {
  return (
    <section className="testi">
      <div className="qm">“</div>
      <div>
        {example && label ? <span className="example">{label}</span> : null}
        <blockquote>{quote}</blockquote>
        <div className="who">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {avatar ? <img className="avatar" src={avatar.url} alt={avatar.alt || name} width={44} height={44} loading="lazy" /> : <i />}
          <span><b>{name}</b>{company && !logo ? ` · ${company}` : ""}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logo ? <img className="co-logo" src={logo.url} alt={logo.alt || company} width={logo.width} height={logo.height} loading="lazy" /> : null}
        </div>
      </div>
    </section>
  );
}

export function MachineMap({ slice }: Props) {
  const locations = rows(slice.primary.locations)
    .map((item) => linked(item.location))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item): MapLocation => ({
      uid: str(item.uid),
      name: str(item.name),
      area: str(item.area),
      map_label: str(item.map_label),
      label_x: num(item.label_x),
      label_y: num(item.label_y),
      label_align: str(item.label_align),
      leader_x2: num(item.leader_x2),
      leader_y2: num(item.leader_y2),
      geopoint: item.geopoint && typeof item.geopoint === "object" ? item.geopoint as MapLocation["geopoint"] : null,
      order: num(item.order),
      status: str(item.status),
    }))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const upcomingLabels = [...new Set(locations.filter(isUpcoming).map((location) => (location.status || "").trim()))];
  return (
    <section className="map" id="map">
      <div>
        {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
        <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        <Rich field={rich(slice.primary.intro)} className="sub" />
        {slice.variation !== "mapOnly" ? (
          <ul className="loc">
            {locations.map((location) => (
              <li key={location.uid || location.map_label}>
                <span className="loc-name">
                  {location.name}
                  {isUpcoming(location) ? <em className="soon-badge">{location.status}</em> : null}
                </span>
                <span className="loc-area">{location.area}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {upcomingLabels.length || str(slice.primary.map_credit) ? (
          <p className="mapnote">
            {upcomingLabels.map((label) => (
              <span className="maplegend" key={label}><i className="dot soon" aria-hidden="true" />{label}</span>
            ))}
            {str(slice.primary.map_credit)}
          </p>
        ) : null}
      </div>
      <LisbonMap locations={locations} />
    </section>
  );
}

export function FounderStory({ slice, context }: Props) {
  const photo = picture(slice.primary.image);
  const locale = site(context).locale;
  const imageFirst = slice.variation !== "imageRight";
  return (
    <section className="founders" style={imageFirst ? undefined : { direction: "rtl" }}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="portrait" src={photo.url} alt={photo.alt} style={{ direction: "ltr" }} />
      ) : null}
      <div className="copy" style={{ direction: "ltr" }}>
        {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
        <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        <Rich field={rich(slice.primary.body)} />
        {str(slice.primary.signature) ? <div className="sig">{str(slice.primary.signature)}</div> : null}
        <div className="ctas" style={{ marginTop: 28 }}>
          <Cta className="tl" label={str(slice.primary.cta_label)} href={hrefFrom(linkField(slice.primary.cta_link), locale)} />
        </div>
      </div>
    </section>
  );
}

export function TeamGrid({ slice }: Props) {
  const members = rows(slice.primary.members);
  if (!members.length) return null;
  return (
    <section>
      {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
      <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
      <div className="team" style={{ marginTop: 36 }}>
        {members.map((member) => {
          const photo = picture(member.photo);
          return (
            <article key={str(member.name)}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo.url} alt={photo.alt || str(member.name)} />
              ) : null}
              <div>
                <h3>{str(member.name)}</h3>
                <p>{str(member.role)}</p>
                {str(member.bio) ? <p className="bio">{str(member.bio)}</p> : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const CATEGORY_LABEL: Record<Locale, Record<string, string>> = {
  "en-gb": { boxes: "Snack boxes", vending: "Vending", general: "General" },
  "pt-pt": { boxes: "Caixas de snacks", vending: "Máquinas", general: "Geral" },
};

export function FAQ({ slice, context }: Props) {
  const info = site(context);
  const items = rows(slice.primary.items)
    .map((item) => linked(item.item))
    .filter((item): item is Record<string, unknown> => Boolean(item && str(item?.question)));
  const grouped = slice.variation === "plain" && new Set(items.map((item) => str(item.category))).size > 1;
  const categories = ["boxes", "vending", "general"].filter((category) => items.some((item) => str(item.category) === category));
  const renderItem = (item: Record<string, unknown>, index: number) => (
    <details className="qa" key={str(item.uid) || str(item.question)} open={index === 0 && !grouped}>
      <summary>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <b>{str(item.question)}</b>
        <i />
      </summary>
      <Rich field={rich(item.answer)} />
    </details>
  );
  return (
    <section className={`faq ${slice.variation === "plain" ? "plain" : ""}`}>
      <div>
        {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
        <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        <Rich field={rich(slice.primary.intro)} className="sub" />
        {slice.variation === "withContactCard" ? (
          <div className="contact">
            <b>{str(slice.primary.card_title)}</b>
            <a href={`mailto:${info.email}`}>{info.email}</a>
            <br />
            {info.locale === "pt-pt" ? "ou fale connosco no " : "or message us on "}
            <a href={info.whatsapp}>WhatsApp</a>
          </div>
        ) : null}
      </div>
      <div>
        {grouped
          ? categories.map((category) => (
            <div key={category}>
              <div className="cat-label">{CATEGORY_LABEL[info.locale][category]}</div>
              {items.filter((item) => str(item.category) === category).map((item, index) => renderItem(item, index))}
            </div>
          ))
          : items.map((item, index) => renderItem(item, index))}
      </div>
    </section>
  );
}

export function CTABanner({ slice, context }: Props) {
  const info = site(context);
  const locale = info.locale;
  return (
    <div className="final">
      <div className="t">
        <h2><Rich field={rich(slice.primary.title)} /></h2>
        <Rich field={rich(slice.primary.body)} />
        {slice.variation === "withHubSpotForm" ? null : (
          <div className="ctas">
            <Cta className="btn cream" label={str(slice.primary.cta1_label)} href={hrefFrom(linkField(slice.primary.cta1_link), locale)} />
            <Cta className="btn ghost" label={str(slice.primary.cta2_label)} href={hrefFrom(linkField(slice.primary.cta2_link), locale)} />
          </div>
        )}
      </div>
      {slice.variation === "withHubSpotForm" ? (
        <div className="formside">
          <FormBlock slice={slice} context={context} />
        </div>
      ) : (
        <div className="g"><div className="logo"><Logo /></div></div>
      )}
    </div>
  );
}

function FormBlock({ slice, context }: Props) {
  const info = site(context);
  const kind = (str(slice.primary.form_selector) || "contact") as "snackbox" | "vending" | "contact";
  const formId = str(slice.primary.form_id) || info.forms[kind] || "";
  return (
    <LeadForm
      kind={kind}
      formId={formId}
      locale={info.locale}
      thankYou={PATHS[info.locale]["thank-you"]}
      consent={str(slice.primary.consent_note)}
      email={info.email}
      whatsapp={info.whatsapp}
    />
  );
}

export function HubSpotForm({ slice, context }: Props) {
  const anchor = str(slice.primary.form_selector) === "contact" ? "contact" : "quote";
  return (
    <section id={anchor} className={slice.variation === "split" ? "form-split" : undefined}>
      <div>
        {str(slice.primary.title) || rich(slice.primary.title) ? <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2> : null}
        <Rich field={rich(slice.primary.intro)} className="sub" />
      </div>
      <FormBlock slice={slice} context={context} />
    </section>
  );
}

export function ImageText({ slice, context }: Props) {
  const photo = picture(slice.primary.image);
  const locale = site(context).locale;
  return (
    <section className={`imagetext ${slice.variation === "imageLeft" ? "image-left" : ""}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.url} alt={photo.alt} />
      ) : null}
      <div className="copy">
        {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
        <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        <Rich field={rich(slice.primary.body)} />
        <div className="ctas">
          <Cta className="tl" label={str(slice.primary.cta_label)} href={hrefFrom(linkField(slice.primary.cta_link), locale)} />
        </div>
      </div>
    </section>
  );
}

const TILE_COLOURS = ["purple", "orange", "yellow", "green", "peach", "cream"];

function Bestsellers({ slice, locale }: { slice: SliceLike; locale: Locale }) {
  const tiles = rows(slice.primary.tiles).filter((item) => picture(item.image));
  const cols = tiles.length <= 5 ? Math.max(tiles.length, 1) : tiles.length % 3 === 0 ? 3 : 4;
  return (
    <section className="bestsellers">
      {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
      <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
      <div className="bs-grid" style={{ marginTop: 40, ["--cols" as string]: cols }}>
        {tiles.map((item, index) => {
          const photo = picture(item.image);
          if (!photo) return null;
          const colour = str(item.background).toLowerCase();
          const href = hrefFrom(linkField(item.link), locale);
          const body = (
            <>
              <div className="bs-art" data-bg={TILE_COLOURS.includes(colour) ? colour : "purple"}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt={photo.alt} loading="lazy" data-wide={photo.width / photo.height > 2 ? "" : undefined} />
                {str(item.sticker) ? <span className="bs-sticker">{str(item.sticker)}</span> : null}
              </div>
              <div className="bs-brand">{str(item.brand)}</div>
              {str(item.description) ? <p className="bs-desc">{str(item.description)}</p> : null}
            </>
          );
          return href ? (
            href.startsWith("/") ? <Link key={`${photo.url}-${index}`} className="bs-tile" href={href}>{body}</Link> : <a key={`${photo.url}-${index}`} className="bs-tile" href={href}>{body}</a>
          ) : (
            <div key={`${photo.url}-${index}`} className="bs-tile">{body}</div>
          );
        })}
      </div>
      <div className="bs-cta">
        <Cta className="btn p" label={str(slice.primary.cta_label)} href={hrefFrom(linkField(slice.primary.cta_link), locale)} />
      </div>
    </section>
  );
}

export function Gallery({ slice, context }: Props) {
  if (slice.variation === "bestsellers") return <Bestsellers slice={slice} locale={site(context).locale} />;
  const images = rows(slice.primary.images);
  if (slice.variation === "carousel") {
    return (
      <section>
        {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
        <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
        <div className="scrollx" style={{ marginTop: 28 }}>
          {images.map((item) => {
            const photo = picture(item.image);
            if (!photo) return null;
            return (
              <figure key={photo.url}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt={photo.alt} />
                {str(item.caption) ? <figcaption>{str(item.caption)}</figcaption> : null}
              </figure>
            );
          })}
        </div>
      </section>
    );
  }
  return (
    <section>
      {str(slice.primary.eyebrow) ? <div className="lbl">{str(slice.primary.eyebrow)}</div> : null}
      <h2 className="h2"><Rich field={rich(slice.primary.title)} /></h2>
      <div className="gallery-grid" style={{ marginTop: 32 }}>
        {images.map((item) => {
          const photo = picture(item.image);
          if (!photo) return null;
          return (
            <figure key={photo.url}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={photo.alt} />
              {str(item.caption) ? <figcaption>{str(item.caption)}</figcaption> : null}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

export function LegalText({ slice }: Props) {
  const body = rich(slice.primary.body);
  const headings = (body ?? []).flatMap((block) => (block.type === "heading2" && "text" in block ? [block.text] : []));
  return (
    <section>
      <article className="legal">
        {str(slice.primary.title) ? <h1 className="h2" style={{ marginTop: 0 }}>{str(slice.primary.title)}</h1> : null}
        {str(slice.primary.updated) ? <p className="updated">{str(slice.primary.updated)}</p> : null}
        {bool(slice.primary.show_toc) && headings.length ? (
          <nav className="toc">
            {headings.map((title) => (
              <a key={title} href={`#${slug(title)}`}>{title}</a>
            ))}
          </nav>
        ) : null}
        <Rich field={body} mode="document" />
      </article>
    </section>
  );
}

function slug(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function CookieDeclaration({ slice }: Props) {
  return (
    <section className="cookie-decl">
      <article className="legal">
        <Rich field={rich(slice.primary.intro)} />
        <script id="CookieDeclaration" src="https://consent.cookiebot.com/2e2300ea-576b-4ef2-9657-365da9af5222/cd.js" type="text/javascript" async />
      </article>
    </section>
  );
}
