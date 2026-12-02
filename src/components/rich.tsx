import { PrismicRichText, type JSXMapSerializer } from "@prismicio/react";
import { isFilled, type LinkField, type RichTextField } from "@prismicio/client";
import { documentUrl, type Locale } from "@/lib/routes";

export function hrefFrom(link: LinkField | null | undefined, locale: Locale): string {
  if (!link || !isFilled.link(link)) return "";
  if (link.link_type === "Web") return link.url || "";
  if (link.link_type === "Document") return documentUrl(link.type, "uid" in link ? link.uid : null, link.lang || locale);
  if (link.link_type === "Media") return link.url || "";
  return "";
}

function slug(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const inline: JSXMapSerializer = {
  heading1: ({ children }) => <>{children}</>,
  heading2: ({ children, node }) => <h2 id={slug("text" in node ? node.text : "")}>{children}</h2>,
  heading3: ({ children }) => <h3>{children}</h3>,
  paragraph: ({ children }) => <p>{children}</p>,
  list: ({ children }) => <ul>{children}</ul>,
  oList: ({ children }) => <ol>{children}</ol>,
  listItem: ({ children }) => <li>{children}</li>,
  oListItem: ({ children }) => <li>{children}</li>,
  label: ({ node, children }) => (node.data.label === "highlight" ? <span>{children}</span> : <>{children}</>),
  hyperlink: ({ node, children }) => {
    const href = "url" in node.data ? node.data.url : "";
    return <a href={href || "#"}>{children}</a>;
  },
};

const documentMap: JSXMapSerializer = {
  ...inline,
  heading1: ({ children }) => <h1 className="h2">{children}</h1>,
  hyperlink: ({ node, children }) => {
    const href = "url" in node.data ? node.data.url : "";
    const external = typeof href === "string" && href.startsWith("http");
    return (
      <a href={href || "#"} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        {children}
      </a>
    );
  },
};

export function Rich({
  field,
  className,
  mode = "inline",
}: {
  field: RichTextField | null | undefined;
  className?: string;
  mode?: "inline" | "document";
}) {
  if (!isFilled.richText(field)) return null;
  const block = <PrismicRichText field={field} components={mode === "document" ? documentMap : inline} />;
  return className ? <div className={className}>{block}</div> : block;
}

export function textOf(field: RichTextField | null | undefined): string {
  if (!field) return "";
  return field.map((block) => ("text" in block ? block.text : "")).filter(Boolean).join("\n");
}
