import type { PrismicDocument } from "@prismicio/client";
import { richToPlain, SITE } from "@/lib/markdown";
import type { Locale, PageId } from "@/lib/routes";

type Obj = Record<string, unknown>;

const ORG_ID = () => `${SITE()}/#organization`;
const BUSINESS_ID = () => `${SITE()}/#localbusiness`;

function isObj(value: unknown): value is Obj {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function faqEntries(doc: PrismicDocument): { question: string; answer: string }[] {
  const slices = ((doc.data as Obj).slices ?? []) as Obj[];
  const out: { question: string; answer: string }[] = [];
  for (const slice of slices) {
    if (slice.slice_type !== "faq") continue;
    const items = ((slice.primary as Obj)?.items ?? []) as Obj[];
    for (const row of items) {
      for (const value of Object.values(row)) {
        if (!isObj(value) || value.isBroken || !isObj(value.data)) continue;
        const question = typeof value.data.question === "string" ? value.data.question : "";
        const answer = richToPlain(value.data.answer);
        if (question && answer) out.push({ question, answer });
      }
    }
  }
  return out;
}

function localBusiness(locale: Locale) {
  return {
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID(),
    name: "Lofty",
    legalName: "MANDALA CROCANTE - UNIPESSOAL LDA",
    url: SITE(),
    email: "hello@loftymunchies.com",
    telephone: "+351936428283",
    image: "https://images.prismic.io/292cbe87/IkuGGAeOqcpXV01Z_lofty-share-1200x630.jpg",
    description: locale === "pt-pt"
      ? "Snacks saudáveis de marcas portuguesas para locais de trabalho em Lisboa: caixas semanais e máquinas de vending só com cartão."
      : "Healthy snacks from Portuguese makers for Lisbon workplaces: weekly snack boxes and card-only vending machines.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Guarda-Mor 39, 2.º",
      postalCode: "1200-681",
      addressLocality: "Lisboa",
      addressCountry: "PT",
    },
    areaServed: { "@type": "City", name: "Lisbon" },
    parentOrganization: { "@id": ORG_ID() },
  };
}

function service(id: PageId, locale: Locale, doc: PrismicDocument, pathname: string) {
  const data = doc.data as Obj;
  const names: Record<string, [string, string]> = {
    "snack-boxes": ["Office snack boxes", "Caixas de snacks para escritórios"],
    vending: ["Healthy snack vending machines", "Máquinas de vending de snacks saudáveis"],
  };
  const types: Record<string, string> = { "snack-boxes": "Office snack box delivery", vending: "Workplace vending machine hosting" };
  return {
    "@type": "Service",
    "@id": `${SITE()}${pathname}#service`,
    name: names[id][locale === "pt-pt" ? 1 : 0],
    serviceType: types[id],
    description: typeof data.meta_description === "string" ? data.meta_description : "",
    url: `${SITE()}${pathname}`,
    provider: { "@id": BUSINESS_ID() },
    areaServed: { "@type": "City", name: "Lisbon" },
    inLanguage: locale === "pt-pt" ? "pt-PT" : "en-GB",
  };
}

/** JSON-LD graph for a page. No prices anywhere: Lofty only gives tailored quotes. */
export function schemaFor(id: PageId, locale: Locale, doc: PrismicDocument, pathname: string): Obj | null {
  const graph: Obj[] = [];
  if (id === "home" || id === "about") graph.push(localBusiness(locale));
  if (id === "snack-boxes" || id === "vending") graph.push(service(id, locale, doc, pathname));
  const faq = faqEntries(doc);
  if (faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${SITE()}${pathname}#faq`,
      inLanguage: locale === "pt-pt" ? "pt-PT" : "en-GB",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    });
  }
  return graph.length ? { "@context": "https://schema.org", "@graph": graph } : null;
}

export function jsonLdString(data: Obj): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
