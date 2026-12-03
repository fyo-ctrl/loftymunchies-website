import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

// On-demand revalidation only (Prismic webhook). No Durable Object queue,
// which keeps the Worker on the free plan. Time-based ISR is intentionally off.
// Page cache lives in KV (free, no payment method). Switch back to R2 once R2 is enabled.
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  tagCache: d1NextTagCache,
  enableCacheInterception: true,
});
