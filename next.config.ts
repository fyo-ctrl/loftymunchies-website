import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: "/contact", destination: "/faq", permanent: false },
      { source: "/pt/contacto", destination: "/pt/faq", permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Markdown for AI tools: "Accept: text/markdown" on any page URL...
        {
          source: "/:path((?!md(?:/|$)|_next|api|slice-simulator|llms\\.txt|sitemap)[^.]*)",
          has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
          destination: "/md/:path",
        },
      ],
      afterFiles: [
        // ...or the same page with .md appended (/about.md, /pt/sobre.md, /index.md for the home page).
        { source: "/index.md", destination: "/md" },
        { source: "/:path((?!md/|_next/|api/).+)\\.md", destination: "/md/:path" },
      ],
      fallback: [],
    };
  },
  async headers() {
    const alt = (path: string) => `<${path}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain", </sitemap.xml>; rel="sitemap"`;
    return [
      // "/" may redirect to "/pt" by Accept-Language unless the lofty_lang cookie is set (src/middleware.ts),
      // so caches must key on both and must not share one copy between visitors.
      {
        source: "/",
        headers: [
          { key: "Link", value: alt("/index.md") },
          { key: "Vary", value: "Accept, Accept-Language, Cookie" },
          { key: "Cache-Control", value: "private, no-cache" },
        ],
      },
      {
        source: "/:path((?!_next|api|md|slice-simulator|llms\\.txt|sitemap)[^.]+)",
        headers: [{ key: "Link", value: alt("/:path.md") }, { key: "Vary", value: "Accept" }],
      },
    ];
  },
};

export default nextConfig;
