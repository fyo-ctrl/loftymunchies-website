import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";
import { htmlAsRichText } from "@prismicio/migrate";

const root = join(dirname(fileURLToPath(import.meta.url)), "legal-src");

const ROUTES = {
  "/privacy-policy": "/privacy",
  "/cookie-policy": "/cookies",
  "/terms-and-conditions": "/terms",
  "/dispute-resolution": "/dispute-resolution",
  "/pt/politica-de-privacidade": "/pt/politica-de-privacidade",
  "/pt/politica-de-cookies": "/pt/politica-de-cookies",
  "/pt/termos-e-condicoes": "/pt/termos",
  "/pt/centro-de-arbitragem": "/pt/centro-de-arbitragem",
};

const FILES = {
  "en-gb": {
    privacy: "privacy-en.md",
    cookies: "cookies-en.md",
    terms: "terms-en.md",
    dispute: "dispute-resolution-en.md",
  },
  "pt-pt": {
    privacy: "privacy-pt.md",
    cookies: "cookies-pt.md",
    terms: "terms-pt.md",
    dispute: "dispute-resolution-pt.md",
  },
};

function unescapeExport(markdown) {
  return markdown.replace(/\\([.[\]()+\-|&*#_!])/g, "$1");
}

function stripNotes(markdown) {
  const lines = markdown.split("\n");
  const kept = [];
  let skipping = false;
  for (const line of lines) {
    const isQuote = /^>\s?/.test(line);
    if (isQuote && /DEVELOPER NOTE|NOTA PARA O PROGRAMADOR|INTERNAL NOTE|NOTA INTERNA/.test(line)) {
      skipping = true;
      continue;
    }
    if (skipping) {
      if (line.trim() === "" || isQuote) continue;
      skipping = false;
    }
    kept.push(line);
  }
  return kept.join("\n").replace(/[ \t]*\[(?:INTERNAL NOTE|NOTA INTERNA):[^\]]*\]/g, "");
}

function rewriteLinks(markdown) {
  return markdown.replace(/https?:\/\/\/+([^\s)]+)/g, (_match, path) => {
    const key = `/${path.replace(/^\/+/, "")}`;
    const route = ROUTES[key];
    if (!route) throw new Error(`Unmapped legal link: ${key}`);
    return route;
  });
}

function fillHosting(markdown) {
  return markdown
    .replaceAll("[HOSTING PROVIDER]", "Cloudflare, Inc.")
    .replaceAll("[FORNECEDOR DE ALOJAMENTO]", "Cloudflare, Inc.");
}

function splitTableRow(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function tablesToParagraphs(markdown) {
  const lines = markdown.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    const next = lines[i + 1] || "";
    if (lines[i].trim().startsWith("|") && /^\|\s*:?-{3,}/.test(next.trim())) {
      const header = splitTableRow(lines[i]);
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const row = splitTableRow(lines[i]);
        out.push(`**${row[0] || ""}**`);
        out.push("");
        for (let column = 1; column < header.length; column += 1) {
          out.push(`${header[column]}: ${row[column] || ""}`);
          out.push("");
        }
        i += 1;
      }
      i -= 1;
      continue;
    }
    out.push(lines[i]);
  }
  return out.join("\n");
}

function demoteHeadings(markdown) {
  return markdown.replace(/^# (?!#)/gm, "## ");
}

function clean(markdown) {
  return demoteHeadings(tablesToParagraphs(rewriteLinks(fillHosting(stripNotes(unescapeExport(markdown))))));
}

function toRichText(markdown) {
  const html = marked.parse(markdown, { gfm: true, breaks: false });
  const { result, warnings } = htmlAsRichText(String(html));
  if (!result.length) return null;
  if (warnings.length) console.warn(warnings.slice(0, 4));
  return result.map((node) => (node.type === "heading1" ? { ...node, type: "heading2" } : node));
}

function read(name) {
  return readFileSync(join(root, name), "utf8");
}

function splitCookies(markdown) {
  const marker = /\[(?:COOKIEBOT COOKIE DECLARATION APPEARS HERE|A DECLARAÇÃO DE COOKIES DO COOKIEBOT APARECE AQUI)\]/;
  if (!marker.test(markdown)) throw new Error("Cookie declaration marker missing");
  const [before, after] = markdown.split(marker);
  return { before: before.trim(), after: after.trim() };
}

function splitDispute(markdown) {
  const index = markdown.search(/^## B\./m);
  if (index === -1) throw new Error("Dispute version B missing");
  const page = markdown.slice(0, index).trim();
  const rest = markdown.slice(index);
  const notice = rest
    .split(/\n\n+/)
    .map((part) => part.trim())
    .find((part) => part && !part.startsWith("##") && !part.includes("MANDALA CROCANTE"));
  if (!notice) throw new Error("Footer dispute notice missing");
  return { page, notice };
}

function titleOf(markdown) {
  const match = markdown.match(/^#{1,2} (.+)$/m);
  return match ? match[1].trim() : "";
}

export function buildLegalRichText() {
  const output = {};
  for (const [locale, files] of Object.entries(FILES)) {
    const privacy = clean(read(files.privacy));
    const terms = clean(read(files.terms));
    const cookies = splitCookies(clean(read(files.cookies)));
    const dispute = splitDispute(clean(read(files.dispute)));
    output[locale] = {
      privacy: { title: titleOf(privacy), body: toRichText(privacy), after: null },
      terms: { title: titleOf(terms), body: toRichText(terms), after: null },
      cookies: { title: titleOf(cookies.before), body: toRichText(cookies.before), after: toRichText(cookies.after) },
      dispute: { title: titleOf(dispute.page), body: toRichText(dispute.page), after: null, notice: toRichText(dispute.notice) },
    };
  }
  assertPublishedCopy(output);
  return output;
}

function textOf(nodes) {
  return (nodes || []).map((node) => node.text || "").join("\n");
}

function assertPublishedCopy(output) {
  for (const [locale, docs] of Object.entries(output)) {
    const blob = JSON.stringify(docs);
    if (/DEVELOPER NOTE|NOTA PARA O PROGRAMADOR|INTERNAL NOTE|NOTA INTERNA|http:\/\/\//.test(blob)) {
      throw new Error(`Legal cleanup leaked into ${locale}`);
    }
    if (/"type":"heading1"/.test(blob)) throw new Error(`heading1 is not allowed in legal rich text (${locale})`);
    if (!blob.includes("DRAFT: for review")) throw new Error(`Draft banner missing in ${locale}`);
    if (!blob.includes("Cloudflare, Inc.")) throw new Error(`Hosting provider missing in ${locale}`);
    const privacy = textOf(docs.privacy.body);
    if (locale === "en-gb" && !privacy.includes("[DATE OF PUBLICATION]")) throw new Error("EN date placeholder removed");
    if (locale === "pt-pt" && !privacy.includes("[DATA DE PUBLICAÇÃO]")) throw new Error("PT date placeholder removed");
    if (!privacy.includes("[CAPITAL SOCIAL]")) throw new Error(`Capital placeholder missing in ${locale}`);
  }
}
