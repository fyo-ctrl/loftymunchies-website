import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

// On-demand revalidation only (Prismic webhook). No Durable Object queue,
// which keeps the Worker on the free plan. Time-based ISR is intentionally off.
// Page cache lives in KV (free, no payment method). Switch back to R2 once R2 is enabled.
//
// Only whole pages are stored in KV. Next's per-request fetch cache (each Prismic API response) is not:
// every Prismic publish changes the API ref, so every response URL becomes a new key and each regenerated
// page used to write one page entry plus one or more orphaned fetch entries. That roughly doubled the daily
// KV writes on busy publishing days (free limit: 1,000 puts a day). Pages are still cached whole, and a
// regeneration just asks Prismic again (its CDN answers quickly).
const pageCacheOnly = {
  name: kvIncrementalCache.name,
  async get(key: string, cacheType?: "cache" | "fetch") {
    if (cacheType === "fetch") return null;
    return kvIncrementalCache.get(key, cacheType);
  },
  async set(key: string, value: never, cacheType?: "cache" | "fetch") {
    if (cacheType === "fetch") return;
    await kvIncrementalCache.set(key, value, cacheType);
  },
  async delete(key: string) {
    await kvIncrementalCache.delete(key);
  },
};

export default defineCloudflareConfig({
  incrementalCache: async () => pageCacheOnly as never,
  tagCache: d1NextTagCache,
  enableCacheInterception: true,
});
