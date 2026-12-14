import type { PrismicDocument } from "@prismicio/client";
import { documentUrl } from "@/lib/routes";

type Obj = Record<string, unknown>;

export const SITE = () => process.env.NEXT_PUBLIC_SITE_URL || "https://loftymunchies.com";

const SKIP_KEYS = new Set([
  "style", "image_style", "form_id", "portal_id", "region", "form_selector", "map_credit", "consent_note", "fallback_text",
  "website", "instagram", "uid", "category", "status", "order", "featured", "permission_confirmed", "is_example",
]);
// Select fields hold short lower-case tokens such as "imageLeft" or "dark": never copy those into the text.
const ENUM = /^[a-z][A-Za-z0-9_-]{0,24}$/;

function isObj(value: unknown): value is Obj {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isRich(value: unknown): value is Obj[] {
  return Array.isArray(value) && value.length > 0 && value.every((b) => isObj(b) && typeof b.type === "string" && ("text" in b || "spans" in b));
}

function linkHref(value: unknown): string {
  if (!isObj(value)) return "";
  if (value.link_type === "Web" && typeof value.url === "string") return value.url;
  if (value.link_type === "Document" && typeof value.type === "string") {
    return documentUrl(value.type, typeof value.uid === "string" ? value.uid : null, typeof value.lang === "string" ? value.lang : "en-gb");
  }
  return "";
}

function abs(href: string): string {
  return href.startsWith("/") ? `${SITE()}${href}` : href;
}

function inline(block: Obj): string {
  const text = typeof block.text === "string" ? block.text : "";
  const spans = (Array.isArray(block.spans) ? block.spans : []) as Obj[];
  const marks = spans
    .map((span) => {
      const type = span.type;
      const start = Number(span.start);
      const end = Number(span.end);
      if (type === "strong") return { start, end, open: "**", close: "**" };
      if (type === "em") return { start, end, open: "_", close: "_" };
      if (type === "hyperlink") {
        const href = abs(linkHref(span.data));
        return href ? { start, end, open: "[", close: `](${href})` } : null;
      }
      return null;
    })
    .filter((m): m is { start: number; end: number; open: string; close: string } => Boolean(m));
  const points: { at: number; text: string; order: number }[] = [];
  marks.forEach((m, i) => {
    points.push({ at: m.start, text: m.open, order: i });
    points.push({ at: m.end, text: m.close, order: -i });
  });
  points.sort((a, b) => b.at - a.at || b.order - a.order);
  let out = text;
  for (const p of points) out = out.slice(0, p.at) + p.text + out.slice(p.at);
  return out.replace(/\s*\n\s*/g, " ").trim();
}

export function richToMd(blocks: Obj[], headingBase = 2): string {
  const lines: string[] = [];
  for (const block of blocks) {
    const t = inline(block);
    if (!t) continue;
    switch (block.type) {
      case "heading1": lines.push(`${"#".repeat(Math.max(1, headingBase - 1))} ${t}`, ""); break;
      case "heading2": lines.push(`${"#".repeat(headingBase)} ${t}`, ""); break;
      case "heading3": lines.push(`${"#".repeat(headingBase + 1)} ${t}`, ""); break;
      case "list-item": lines.push(`- ${t}`); break;
      case "o-list-item": lines.push(`1. ${t}`); break;
      default: lines.push(t, "");
    }
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function richToPlain(blocks: unknown): string {
  if (!Array.isArray(blocks)) return "";
  return (blocks as Obj[]).map((b) => (typeof b.text === "string" ? b.text : "")).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

function textOf(value: unknown): string {
  if (isRich(value)) return richToPlain(value);
  if (typeof value === "string" && value.trim() && !ENUM.test(value.trim()) && !/^https?:\/\//.test(value)) return value.trim();
  return "";
}

/** One row of a group or one linked document: bold first text, then the rest joined with dashes. */
function rowToMd(row: Obj): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(row)) {
    if (SKIP_KEYS.has(key) || key.endsWith("_link") || key === "key") continue;
    const direct = textOf(value);
    if (direct) { parts.push(direct); continue; }
    if (isObj(value) && value.link_type === "Document" && isObj(value.data)) {
      const inner = rowToMd(value.data as Obj);
      if (inner) parts.push(inner.replace(/^- /, ""));
    }
  }
  if (!parts.length) return "";
  const [first, ...rest] = parts;
  return `- **${first}**${rest.length ? ` — ${rest.join(" — ")}` : ""}`;
}

function docRow(value: unknown): Obj | null {
  if (!isObj(value) || value.link_type !== "Document" || value.isBroken || !isObj(value.data)) return null;
  return value.data as Obj;
}

function fieldsToMd(fields: Obj, headingBase: number, firstTitleAsH1: boolean): string {
  const out: string[] = [];
  const entries = Object.entries(fields);
  for (const [key, value] of entries) {
    if (SKIP_KEYS.has(key)) continue;
    if (key === "title" && isRich(value)) {
      out.push(firstTitleAsH1 ? `# ${richToPlain(value)}` : `${"#".repeat(headingBase)} ${richToPlain(value)}`, "");
      continue;
    }
    if (key.endsWith("_label") && typeof value === "string" && value) {
      const href = abs(linkHref(fields[key.replace(/_label$/, "_link")]));
      if (href) out.push(`[${value}](${href})`, "");
      continue;
    }
    if (key.endsWith("_link")) continue;
    if (key === "eyebrow" && typeof value === "string" && value) { out.push(`_${value}_`, ""); continue; }
    if (isRich(value)) { out.push(richToMd(value, headingBase + 1), ""); continue; }
    if (typeof value === "string") {
      const t = textOf(value);
      if (t) out.push(t, "");
      continue;
    }
    if (Array.isArray(value) && value.length && value.every(isObj)) {
      const lines: string[] = [];
      for (const row of value as Obj[]) {
        // faq rows hold a linked document with a question and answer
        const doc = Object.values(row).map(docRow).find(Boolean) as Obj | undefined;
        if (doc && isRich(doc.answer) && typeof doc.question === "string") {
          lines.push(`### ${doc.question}`, "", richToMd(doc.answer as Obj[], 4), "");
          continue;
        }
        const md = rowToMd(doc ?? row);
        if (md) lines.push(md);
      }
      if (lines.length) out.push(lines.join("\n"), "");
    }
  }
  return out.join("\n");
}

export function docToMarkdown(doc: PrismicDocument, opts: { pathname: string; alternatePathname?: string; lang: "en-GB" | "pt-PT" }): string {
  const data = doc.data as Obj;
  const slices = (Array.isArray(data.slices) ? data.slices : []) as Obj[];
  const title = typeof data.meta_title === "string" ? data.meta_title : "Lofty";
  const description = typeof data.meta_description === "string" ? data.meta_description : "";
  const body: string[] = [];
  slices.forEach((slice, index) => {
    const md = fieldsToMd((slice.primary as Obj) ?? {}, 2, index === 0);
    const items = Array.isArray(slice.items) ? slice.items : [];
    const extra = items.length ? fieldsToMd({ items }, 2, false) : "";
    const joined = [md, extra].filter(Boolean).join("\n").trim();
    if (joined) body.push(joined);
  });
  const front = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `url: ${SITE()}${opts.pathname === "/" ? "" : opts.pathname}`,
    `language: ${opts.lang}`,
    ...(opts.alternatePathname ? [`alternate: ${SITE()}${opts.alternatePathname === "/" ? "" : opts.alternatePathname}`] : []),
    "---",
    "",
  ].join("\n");
  return `${front}\n${body.join("\n\n")}\n`.replace(/\n{3,}/g, "\n\n");
}
