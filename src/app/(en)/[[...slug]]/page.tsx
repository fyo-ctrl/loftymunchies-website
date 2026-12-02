import type { Metadata } from "next";
import { metadataFromPath, PageScreen, pathFromSlug } from "@/components/frame";
import { seedBrands } from "@/content/seed";
import { PATHS } from "@/lib/routes";

export const revalidate = false;

type Params = { slug?: string[] };

export function generateStaticParams(): Params[] {
  const pages = Object.values(PATHS["en-gb"]).map((path) => ({ slug: path === "/" ? [] : path.slice(1).split("/") }));
  const brands = seedBrands("en-gb").map((brand) => ({ slug: ["brands", brand.uid || ""] }));
  return [...pages, ...brands];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  return metadataFromPath("en-gb", pathFromSlug("en-gb", slug));
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const pathname = pathFromSlug("en-gb", slug);
  return <PageScreen locale="en-gb" pathname={pathname} />;
}
