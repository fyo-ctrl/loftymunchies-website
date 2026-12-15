import { PATHS } from "@/lib/routes";
import { PRICING_PATH } from "@/content/pricing";
import { SITE } from "@/lib/markdown";

export const dynamic = "force-static";

export function GET() {
  const site = SITE();
  const en = PATHS["en-gb"];
  const pt = PATHS["pt-pt"];
  const md = (p: string) => `${site}${p === "/" ? "/index" : p}.md`;
  const body = `# Lofty

> Lofty brings healthy snacks from 25+ independent Portuguese makers to Lisbon workplaces, as weekly or bi-weekly snack boxes and card-only vending machines. Dry, healthy snacks only. No installation fee for vending machines. Every plan is a tailored quote. Lofty is run by Fyodor and Alex in Lisbon and has 8 machines in Lisbon.

Every page is also available as Markdown: add .md to the path (for example ${site}/about.md), or request the normal URL with the header "Accept: text/markdown". Pages are available in English (en-GB) and Portuguese (pt-PT).

## Services

- [Snack boxes](${md(en["snack-boxes"])}): weekly or bi-weekly boxes of healthy snacks, delivered to Lisbon offices on Mondays.
- [Vending machines](${md(en.vending)}): Lofty-hosted snack vending machines for workplaces, card payments only, restocked and monitored by Lofty.
- [Pricing](${md(PRICING_PATH["en-gb"])}): how tailored quotes work. Lofty does not publish a price list.

## Company

- [Home](${md(en.home)})
- [About Lofty](${md(en.about)}): Fyodor and Alex, and why Lofty exists.
- [Brands](${md(en.brands)}): the independent Portuguese makers Lofty stocks.
- [FAQ and contact](${md(en.faq)}): deliveries, payments, the snacks, and how to get in touch. /contact redirects here.

## Portuguese (pt-PT)

- [Início](${md(pt.home)})
- [Caixas de snacks](${md(pt["snack-boxes"])})
- [Máquinas de vending](${md(pt.vending)})
- [Marcas](${md(pt.brands)})
- [Sobre](${md(pt.about)})
- [Perguntas frequentes](${md(pt.faq)})
- [Preços](${md(PRICING_PATH["pt-pt"])})

## Legal

- [Terms and conditions](${md(en.terms)})
- [Privacy policy](${md(en.privacy)})
- [Cookie policy](${md(en.cookies)})
- [Consumer dispute resolution](${md(en.dispute)})

## Optional

- [Sitemap in Markdown](${site}/sitemap.md)
- [XML sitemap](${site}/sitemap.xml)

## Contact

- Email: hello@loftymunchies.com
- Quote forms: ${site}/snack-boxes#quote (snack boxes) and ${site}/vending#quote (vending, tailored quote)
- General enquiries form: ${site}/faq#contact (Portuguese: ${site}/pt/faq#contact)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
