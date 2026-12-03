import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.loftymunchies.com";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/slice-simulator", "/thank-you", "/pt/obrigado"],
    },
    sitemap: `${site}/sitemap.xml`,
  };
}
