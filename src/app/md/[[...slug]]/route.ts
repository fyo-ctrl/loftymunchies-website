import { alternateFor } from "@/components/frame";
import { pricingMarkdown, PRICING_PATH } from "@/content/pricing";
import { docToMarkdown, SITE } from "@/lib/markdown";
import { loadBrand, loadPage } from "@/lib/content";
import { htmlLang, resolvePath } from "@/lib/routes";
import { richToPlain } from "@/lib/markdown";

const HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, max-age=300",
  Vary: "Accept",
  "X-Robots-Tag": "noindex",
  Link: `<${SITE()}/llms.txt>; rel="describedby"`,
};

function notFound() {
  return new Response("# Not found\n\nThis page does not exist. See /llms.txt for the list of pages.\n", { status: 404, headers: HEADERS });
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const parts = (slug ?? []).filter(Boolean);
  const pathname = parts.length ? `/${parts.join("/")}` : "/";
  const site = SITE();

  if (pathname === PRICING_PATH["en-gb"]) return new Response(pricingMarkdown("en-gb", site), { headers: HEADERS });
  if (pathname === PRICING_PATH["pt-pt"]) return new Response(pricingMarkdown("pt-pt", site), { headers: HEADERS });

  const resolved = resolvePath(pathname);
  if (!resolved) return notFound();
  const lang = htmlLang(resolved.locale);
  try {
    if (resolved.kind === "brand") {
      const brand = await loadBrand(resolved.uid, resolved.locale);
      const data = (brand?.data ?? {}) as Record<string, unknown>;
      if (!brand || data.permission_confirmed === false) return notFound();
      const name = typeof data.name === "string" ? data.name : resolved.uid;
      const description = richToPlain(data.short_description);
      const origin = typeof data.origin_town === "string" && data.origin_town ? `\n\nFrom ${data.origin_town}.` : "";
      const md = `---\ntitle: ${JSON.stringify(name)}\ndescription: ${JSON.stringify(description)}\nurl: ${site}${pathname}\nlanguage: ${lang}\nalternate: ${site}${alternateFor(pathname)}\n---\n\n# ${name}\n\n${description}${origin}\n`;
      return new Response(md, { headers: HEADERS });
    }
    const doc = await loadPage(resolved.id, resolved.locale);
    return new Response(docToMarkdown(doc, { pathname, alternatePathname: alternateFor(pathname), lang }), { headers: HEADERS });
  } catch {
    return notFound();
  }
}
