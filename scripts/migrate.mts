import { readFileSync } from "node:fs";
import path from "node:path";
import { createMigration, createWriteClient, type Migration, type PrismicDocument } from "@prismicio/client";
import { allSeedDocuments } from "../src/content/seed";
import { buildLegalRichText } from "../src/content/prepare-legal.mjs";

const token = process.env.PRISMIC_WRITE_TOKEN;
if (!token) {
  console.error("Set PRISMIC_WRITE_TOKEN to a permanent write token for repository 292cbe87.");
  process.exit(1);
}

const repository = "292cbe87";
const writeClient = createWriteClient(repository, { writeToken: token });
const migration = createMigration();
const assets = new Map<string, ReturnType<Migration["createAsset"]>>();
const TYPES = ["homepage", "page", "legal_page", "brand", "location", "testimonial", "faq_item", "settings", "navigation", "footer"] as const;

type Json = null | string | number | boolean | Json[] | { [key: string]: Json };
type SeedDoc = ReturnType<typeof allSeedDocuments>[number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function keyOf(type: string, uid: string | null | undefined, lang: string) {
  return `${type}:${uid ?? ""}:${lang}`;
}

function findDocument(type: string, uid: string | null, lang: string) {
  return migration._documents.find((entry) => {
    const doc = entry.document;
    return doc.type === type && doc.lang === lang && (uid ? doc.uid === uid : !doc.uid);
  });
}

function omitInvalid(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(omitInvalid);
  if (!isRecord(value)) return value;
  const out: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    if (child == null) continue;
    if (key === "updated" && child === "") continue;
    out[key] = omitInvalid(child);
  }
  return out;
}

function transform(value: unknown, lang: string): unknown {
  if (Array.isArray(value)) return value.map((item) => transform(item, lang));
  if (!isRecord(value)) return value;

  if (value.link_type === "Document" && typeof value.type === "string") {
    const type = value.type;
    const uid = typeof value.uid === "string" ? value.uid : null;
    const docLang = typeof value.lang === "string" ? value.lang : lang;
    return {
      link_type: "Document",
      id: () => findDocument(type, uid, docLang),
    };
  }

  if (typeof value.url === "string" && value.url.startsWith("/") && isRecord(value.dimensions)) {
    const cached = assets.get(value.url);
    if (cached) return cached;
    const file = readFileSync(path.join(process.cwd(), "public", value.url));
    const asset = migration.createAsset(file, path.basename(value.url), {
      alt: typeof value.alt === "string" ? value.alt : "",
    });
    assets.set(value.url, asset);
    return asset;
  }

  const out: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) out[key] = transform(child, lang);
  return out;
}

function legalKey(uid: string | null): "privacy" | "cookies" | "terms" | "dispute" | null {
  if (uid === "privacy" || uid === "cookies" || uid === "terms") return uid;
  if (uid === "dispute-resolution") return "dispute";
  return null;
}

const documents = allSeedDocuments();
const english = documents.filter((doc) => doc.lang === "en-gb");
const portuguese = documents.filter((doc) => doc.lang === "pt-pt");
const registered = new Map<string, ReturnType<Migration["createDocument"]>>();
const legalRich = buildLegalRichText() as Record<string, Record<string, { body: unknown; after: unknown; notice?: unknown }>>;

function prepare(doc: SeedDoc) {
  const data = structuredClone(doc.data) as Record<string, unknown>;
  const pack = legalRich[doc.lang];
  const key = legalKey(doc.uid);
  if (doc.type === "legal_page" && key && pack?.[key] && Array.isArray(data.slices)) {
    const bodies = [pack[key].body, pack[key].after].filter(Boolean);
    let index = 0;
    data.slices = (data.slices as Record<string, unknown>[]).map((slice) => {
      if (slice.slice_type !== "legal_text") return slice;
      const body = bodies[index] ?? bodies[0];
      index += 1;
      const primary = { ...(slice.primary as Record<string, unknown>), body };
      return { ...slice, primary };
    });
  }
  if (doc.type === "footer" && pack?.dispute?.notice) data.notice = pack.dispute.notice;
  if (Array.isArray(data.slices)) {
    data.slices = (data.slices as Record<string, unknown>[]).map((slice) => ({
      slice_type: slice.slice_type,
      variation: slice.variation,
      primary: slice.primary,
      items: Array.isArray(slice.items) ? slice.items : [],
    }));
  }
  return transform(omitInvalid(data), doc.lang) as Json;
}

async function loadExisting() {
  const found = new Map<string, PrismicDocument>();
  for (const type of TYPES) {
    for (const lang of ["en-gb", "pt-pt"] as const) {
      const docs = await writeClient.getAllByType(type, { lang });
      for (const doc of docs) found.set(keyOf(type, doc.uid, lang), doc);
    }
  }
  return found;
}

function register(doc: SeedDoc, existing: Map<string, PrismicDocument>, master?: ReturnType<Migration["createDocument"]>) {
  const title = `${doc.lang === "pt-pt" ? "PT" : "EN"} ${doc.uid || doc.type}`;
  const data = prepare(doc) as never;
  const current = existing.get(keyOf(doc.type, doc.uid, doc.lang));
  const label = `${doc.type}/${doc.uid ?? "(single)"} [${doc.lang}]`;
  if (current) {
    console.log(`update ${label}`);
    return migration.updateDocument({ ...current, data, tags: current.tags ?? [] }, title);
  }
  console.log(`create ${label}`);
  return migration.createDocument(
    {
      type: doc.type,
      lang: doc.lang,
      ...(doc.uid ? { uid: doc.uid } : {}),
      tags: [],
      data,
    },
    title,
    master ? { masterLanguageDocument: master } : undefined,
  );
}

const existing = await loadExisting();
let updates = 0;
let creates = 0;
for (const doc of english) {
  const before = existing.has(keyOf(doc.type, doc.uid, doc.lang));
  registered.set(keyOf(doc.type, doc.uid, "en-gb"), register(doc, existing));
  if (before) updates += 1;
  else creates += 1;
}
for (const doc of portuguese) {
  const before = existing.has(keyOf(doc.type, doc.uid, doc.lang));
  const master = registered.get(keyOf(doc.type, doc.uid, "en-gb"));
  register(doc, existing, before ? undefined : master);
  if (before) updates += 1;
  else creates += 1;
}

console.log(`Migration ready: ${creates} to create, ${updates} to update, ${assets.size} assets queued.`);
if (creates === 0 && updates === 0) {
  console.log("Nothing to migrate.");
  process.exit(0);
}

await writeClient.migrate(migration, {
  reporter: (event) => console.log(event.type ?? event),
});

const published = await writeClient.publishMigrationRelease();
console.log(`Published ${published.totalItems} documents.`);
