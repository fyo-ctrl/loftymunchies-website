import type { MetadataRoute } from "next";
import { seedBrands } from "@/content/seed";
import { PRICING_PATH } from "@/content/pricing";
import { PATHS, brandPath, type PageId } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://loftymunchies.com";
  const pages = (Object.keys(PATHS["en-gb"]) as PageId[])
    .filter((id) => !["not-found", "thank-you", "terms", "privacy", "cookies", "dispute"].includes(id))
    .map((id) => ({
      url: `${site}${PATHS["en-gb"][id]}`,
      alternates: { languages: { "en-GB": `${site}${PATHS["en-gb"][id]}`, "pt-PT": `${site}${PATHS["pt-pt"][id]}` } },
    }));
  const brands = seedBrands("en-gb").map((brand) => {
    const uid = brand.uid || "";
    return {
      url: `${site}${brandPath("en-gb", uid)}`,
      alternates: { languages: { "en-GB": `${site}${brandPath("en-gb", uid)}`, "pt-PT": `${site}${brandPath("pt-pt", uid)}` } },
    };
  });
  const pricing = {
    url: `${site}${PRICING_PATH["en-gb"]}`,
    alternates: { languages: { "en-GB": `${site}${PRICING_PATH["en-gb"]}`, "pt-PT": `${site}${PRICING_PATH["pt-pt"]}` } },
  };
  return [...pages, pricing, ...brands];
}
