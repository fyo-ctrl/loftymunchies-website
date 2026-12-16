// Brand page slugs (same list in /brands/<slug> and /pt/marcas/<slug>). Kept as a tiny standalone file so the
// middleware can use it without importing the large seed content. The middleware answers any other brand slug
// with the cached 404, because every random /brands/<junk> request otherwise renders and writes new KV entries
// (free plan: 1,000 writes a day). When a brand is added in Prismic, add its slug here (and it is already
// revalidated through the seed list in /api/revalidate, so add it to the seed too).
export const BRAND_SLUGS: readonly string[] = [
  "aquela-kombucha",
  "why-not",
  "better-with",
  "tarwi",
  "im-nat",
  "pepita",
  "biobarra",
  "oh-my-snacks",
  "paparico",
  "bettery",
  "gutsy-captain",
  "urban-foods",
  "sunlover",
  "truppi",
  "fruut",
  "nau-do-cacau",
  "spalls",
  "gluoff",
  "klaaark",
  "pace",
  "frutacool",
  "hey-kay",
  "perfect-peaks",
  "corial",
  "incribel",
  "vitalshot",
];
