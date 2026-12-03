import type { Metadata } from "next";
import { metadataFromPath, PageScreen, pathFromSlug } from "@/components/frame";
import { seedBrands } from "@/content/seed";
import { PATHS } from "@/lib/routes";

export const revalidate = false;

type Params = { slug?: string[] };

export function generateStaticParams(): Params[] {
  const pages = Object.values(PATHS["pt-pt"]).map((path) => {
    const rest = path.replace(/^\/pt\/?/, "");
    return { slug: rest ? rest.split("/") : [] };
  });
  const brands = seedBrands("pt-pt").map((brand) => ({ slug: ["marcas", brand.uid || ""] }));
  return [...pages, ...brands];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  return metadataFromPath("pt-pt", pathFromSlug("pt-pt", slug));
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  return <PageScreen locale="pt-pt" pathname={pathFromSlug("pt-pt", slug)} />;
}
