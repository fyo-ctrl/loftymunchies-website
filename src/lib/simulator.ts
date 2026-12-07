import * as prismic from "@prismicio/client";
import { repositoryName } from "@/prismicio";

type Json = unknown;

function collectIds(value: Json, ids: Set<string>) {
  if (Array.isArray(value)) value.forEach((item) => collectIds(item, ids));
  else if (value && typeof value === "object") {
    const field = value as { link_type?: string; id?: string; data?: unknown; isBroken?: boolean };
    if (field.link_type === "Document" && field.id && !field.data && !field.isBroken) ids.add(field.id);
    Object.values(value).forEach((item) => collectIds(item, ids));
  }
}

function attach(value: Json, docs: Map<string, prismic.PrismicDocument>): Json {
  if (Array.isArray(value)) return value.map((item) => attach(item, docs));
  if (value && typeof value === "object") {
    const field = value as { link_type?: string; id?: string; data?: unknown };
    const out: Record<string, Json> = {};
    for (const [key, item] of Object.entries(value)) out[key] = attach(item, docs);
    if (field.link_type === "Document" && field.id && !field.data) {
      const doc = docs.get(field.id);
      if (doc) Object.assign(out, { uid: doc.uid, lang: doc.lang, data: doc.data });
    }
    return out;
  }
  return value;
}

/**
 * The simulator only sends link stubs for content relationships (brands in the brand wall, locations on
 * the map, testimonials in the carousel). The site normally gets their fields via fetchLinks, so fill them
 * in here from the published documents, or those slices would preview empty.
 * no-store: nothing from the simulator goes into the KV-backed fetch cache (free-plan write cap).
 */
export async function withLinkedData(slices: Json[]): Promise<Json[]> {
  const ids = new Set<string>();
  collectIds(slices, ids);
  if (!ids.size) return slices;
  try {
    const client = prismic.createClient(repositoryName, { fetchOptions: { cache: "no-store" } });
    const docs = await client.getAllByIDs([...ids], { lang: "*" });
    return attach(slices, new Map(docs.map((doc) => [doc.id, doc]))) as Json[];
  } catch {
    return slices;
  }
}

