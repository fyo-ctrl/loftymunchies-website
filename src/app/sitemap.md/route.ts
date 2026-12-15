import { seedBrands } from "@/content/seed";
import { PRICING_PATH } from "@/content/pricing";
import { SITE } from "@/lib/markdown";
import { brandPath, PATHS, type PageId } from "@/lib/routes";

export const dynamic = "force-static";

const HIDDEN: PageId[] = ["not-found", "thank-you"];
const LABEL: Record<string, [string, string]> = {
  home: ["Home", "Início"],
  "snack-boxes": ["Snack boxes", "Caixas de snacks"],
  vending: ["Vending machines", "Máquinas de vending"],
  brands: ["Brands", "Marcas"],
  about: ["About", "Sobre"],
  faq: ["FAQ and contact", "Perguntas frequentes"],
  terms: ["Terms and conditions", "Termos e condições"],
  privacy: ["Privacy policy", "Política de privacidade"],
  cookies: ["Cookie policy", "Política de cookies"],
  dispute: ["Consumer dispute resolution", "Centro de arbitragem"],
};

export function GET() {
  const site = SITE();
  const link = (label: string, p: string) => `- [${label}](${site}${p === "/" ? "" : p}) · [Markdown](${site}${p === "/" ? "/index" : p}.md)`;
  const section = (title: string, idx: 0 | 1, locale: "en-gb" | "pt-pt") => {
    const ids = (Object.keys(PATHS[locale]) as PageId[]).filter((id) => !HIDDEN.includes(id));
    const lines = ids.map((id) => link(LABEL[id][idx], PATHS[locale][id]));
    lines.push(link(idx === 0 ? "Pricing" : "Preços", PRICING_PATH[locale]));
    for (const brand of seedBrands(locale)) {
      const name = (brand.data as { name?: string }).name || brand.uid || "";
      lines.push(link(`Brand: ${name}`, brandPath(locale, brand.uid || "")));
    }
    return `## ${title}\n\n${lines.join("\n")}\n`;
  };
  const body = `# Lofty sitemap\n\nAll public pages of ${site}, with a Markdown version of each. Summary for AI tools: ${site}/llms.txt\n\n${section("English (en-GB)", 0, "en-gb")}\n${section("Português (pt-PT)", 1, "pt-pt")}`;
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
