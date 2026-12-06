import type { RichTextField } from "@prismicio/client";

type Span = { start: number; end: number; type: "label"; data: { label: string } };

export function heading(text: string, highlight?: string): RichTextField {
  const spans: Span[] = [];
  if (highlight) {
    const start = text.indexOf(highlight);
    if (start >= 0) spans.push({ start, end: start + highlight.length, type: "label", data: { label: "highlight" } });
  }
  return [{ type: "heading1", text, spans }];
}

export function paragraphs(texts: string[]): RichTextField {
  return texts.map((text) => ({ type: "paragraph" as const, text, spans: [] })) as RichTextField;
}

export function bulletList(items: string[]): RichTextField {
  return items.map((text) => ({ type: "list-item" as const, text, spans: [] })) as RichTextField;
}

export function image(url: string, alt: string, width: number, height: number) {
  return {
    id: url,
    url,
    alt,
    copyright: null,
    dimensions: { width, height },
    edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
  };
}

export function webLink(url: string) {
  return { link_type: "Web" as const, url };
}

export function emptyLink() {
  return { link_type: "Any" as const };
}

export function asText(field: RichTextField | null | undefined): string {
  if (!field) return "";
  return field.map((block) => ("text" in block ? block.text : "")).join("\n");
}
