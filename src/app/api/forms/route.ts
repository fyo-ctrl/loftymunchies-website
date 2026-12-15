import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import { COMMUNICATIONS_SUBSCRIPTION_ID, COPY, FIELDS, type FieldName, type FormKind } from "@/content/forms";
import type { Locale } from "@/lib/routes";

export const dynamic = "force-dynamic";

// Server-side relay to HubSpot's Forms Submission API. The browser only talks to our own origin, so
// nothing from HubSpot (no script, no cookie) touches a visitor before they choose to submit.
const PORTAL = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID || "147844553";
const REGION = (process.env.NEXT_PUBLIC_HUBSPOT_REGION || "eu1").replace(/[^a-z0-9]/gi, "") || "eu1";

// The six Lofty forms: EN (env) and PT (Prismic settings). Anything else is refused.
const FORMS: Record<string, { kind: FormKind; locale: Locale }> = {
  [process.env.NEXT_PUBLIC_HUBSPOT_FORM_SNACKBOX || "f7c3630e-cc3e-4716-b978-58a22a4f10f4"]: { kind: "snackbox", locale: "en-gb" },
  [process.env.NEXT_PUBLIC_HUBSPOT_FORM_VENDING || "bff5c1f3-84a4-4e0e-8c94-bad11ad80e66"]: { kind: "vending", locale: "en-gb" },
  [process.env.NEXT_PUBLIC_HUBSPOT_FORM_CONTACT || "b6e98ebc-a557-4a50-9936-5b5eb3dd9084"]: { kind: "contact", locale: "en-gb" },
  "33ce9b37-b0b1-4557-9549-0757a8eaa362": { kind: "snackbox", locale: "pt-pt" },
  "13bb351f-d331-4da9-86e2-98eb44e069d4": { kind: "vending", locale: "pt-pt" },
  "ef8d895f-abbb-43a6-9513-41d147d29aa8": { kind: "contact", locale: "pt-pt" },
};

const MAX: Record<FieldName, number> = {
  firstname: 100, lastname: 100, email: 254, phone: 40, company: 150, numemployees: 9, message: 5000, address: 200, city: 100,
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const RATE_MAX = 5;
const RATE_WINDOW = 600;
type D1Lite = { prepare: (sql: string) => { bind: (...v: unknown[]) => { first: <T>() => Promise<T | null>; run: () => Promise<unknown> } } };

function ipv6Prefix(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = ip.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return `${full.slice(0, 4).map((x) => x || "0").join(":")}::/64`;
}

async function rateLimited(ip: string): Promise<boolean> {
  if (!ip) return false;
  try {
    const db = (getCloudflareContext().env as unknown as { NEXT_TAG_CACHE_D1?: D1Lite }).NEXT_TAG_CACHE_D1;
    if (!db) return false;
    // IPv6 visitors get a whole /64 from their ISP, so count per /64 rather than per address.
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`lofty-forms:${ipv6Prefix(ip)}`));
    const key = [...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
    const now = Math.floor(Date.now() / 1000);
    const row = await db.prepare("SELECT count(*) AS n FROM form_rate WHERE ip_hash = ? AND at > ?").bind(key, now - RATE_WINDOW).first<{ n: number }>();
    if ((row?.n ?? 0) >= RATE_MAX) return true;
    await db.prepare("INSERT INTO form_rate (ip_hash, at) VALUES (?, ?)").bind(key, now).run();
    if (Math.random() < 0.1) await db.prepare("DELETE FROM form_rate WHERE at < ?").bind(now - 86_400).run();
    return false;
  } catch (error) {
    // never block a real lead because the limiter failed
    console.error("Form rate limit check failed", String(error));
    return false;
  }
}

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) return bad("origin", 403);
    } catch {
      return bad("origin", 403);
    }
  }
  if (Number(request.headers.get("content-length") || 0) > 20_000) return bad("too large", 413);

  // Per-IP rate limit: at most RATE_MAX submissions per RATE_WINDOW seconds, counted in D1 (free tier).
  // Only a salted SHA-256 of the IP is stored, and rows older than a day are pruned.
  const limited = await rateLimited(request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "");
  if (limited) return bad("rate limited", 429);

  let body: {
    formId?: unknown; fields?: Record<string, unknown>; processing?: unknown; communications?: unknown;
    hutk?: unknown; pageUri?: unknown; pageName?: unknown; website?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return bad("invalid json");
  }

  // Honeypot: real visitors never see or fill this field. Pretend it worked.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }

  const formId = typeof body.formId === "string" ? body.formId : "";
  const form = FORMS[formId];
  if (!form) return bad("unknown form");
  const copy = COPY[form.locale];

  const fields: { objectTypeId: string; name: string; value: string }[] = [];
  for (const def of FIELDS[form.kind]) {
    const raw = body.fields?.[def.name];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) {
      if (def.required) return bad(`missing ${def.name}`);
      continue;
    }
    if (value.length > MAX[def.name]) return bad(`too long ${def.name}`);
    if (def.name === "email" && !EMAIL.test(value)) return bad("invalid email");
    if (def.name === "numemployees" && !/^\d{1,9}$/.test(value)) return bad("invalid numemployees");
    fields.push({ objectTypeId: "0-1", name: def.name, value });
  }
  if (body.processing !== true) return bad("consent required");

  // hutk ties the submission to the visitor's HubSpot tracking cookie. The client only sends it after marketing consent.
  const hutk = typeof body.hutk === "string" && /^[a-f0-9]{32}$/i.test(body.hutk) ? body.hutk : undefined;
  // HubSpot scores submissions without the visitor's IP and real page as likely spam, so pass both.
  let pageUri: string | undefined;
  if (typeof body.pageUri === "string") {
    try {
      const u = new URL(body.pageUri);
      if (u.host === new URL(request.url).host) pageUri = u.href.slice(0, 500);
    } catch {}
  }
  pageUri ||= `${new URL(request.url).origin}${form.locale === "pt-pt" ? "/pt" : "/"}`;
  // loftymunchies.com is registered in HubSpot's tracked site domains (14 Dec), so the real page URL is sent.
  // An unregistered host makes HubSpot file the submission as "Unregistered Site Domain" spam.
  const ipRaw = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const ipAddress = /^[0-9a-f.:]{3,45}$/i.test(ipRaw) ? ipRaw : undefined;
  const userAgent = (request.headers.get("user-agent") || "").slice(0, 400);
  const pageName = typeof body.pageName === "string" ? body.pageName.slice(0, 200) : undefined;

  const payload = {
    submittedAt: Date.now(),
    fields,
    context: { ...(hutk ? { hutk } : {}), ...(ipAddress ? { ipAddress } : {}), pageUri, ...(pageName ? { pageName } : {}) },
    legalConsentOptions: {
      consent: {
        consentToProcess: true,
        text: copy.process,
        communications: [{ value: body.communications === true, subscriptionTypeId: COMMUNICATIONS_SUBSCRIPTION_ID, text: copy.comms }],
      },
    },
  };

  // Backup copy of every lead in D1 (free tier, separate from the KV page cache), so nothing is lost
  // if HubSpot is down or drops a submission. Read with: SELECT * FROM leads ORDER BY id DESC.
  type D1 = { prepare: (sql: string) => { bind: (...v: unknown[]) => { run: () => Promise<{ meta?: { last_row_id?: number } }> } } };
  let db: D1 | undefined;
  let leadId: number | undefined;
  try {
    db = (getCloudflareContext().env as unknown as { NEXT_TAG_CACHE_D1?: D1 }).NEXT_TAG_CACHE_D1;
    if (db) {
      const email = fields.find((f) => f.name === "email")?.value || "";
      const saved = await db
        .prepare("INSERT INTO leads (created_at, form_id, kind, locale, email, payload, page_uri) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .bind(new Date().toISOString(), formId, form.kind, form.locale, email, JSON.stringify({ fields, communications: body.communications === true }), pageUri || null)
        .run();
      leadId = saved.meta?.last_row_id;
    }
  } catch (error) {
    console.error("Lead backup insert failed", String(error));
  }

  let hsStatus = 0;
  let hsBody = "";
  try {
    const res = await fetch(`https://api-${REGION}.hsforms.com/submissions/v3/integration/submit/${PORTAL}/${formId}`, {
      method: "POST",
      // The v3 API has no user-agent field; forwarding the visitor's header is harmless and avoids a bare server UA.
      headers: { "Content-Type": "application/json", ...(userAgent ? { "User-Agent": userAgent } : {}) },
      body: JSON.stringify(payload),
    });
    hsStatus = res.status;
    hsBody = (await res.text()).slice(0, 1000);
    console.log("HubSpot form submission", form.kind, form.locale, hsStatus, hsBody.slice(0, 300));
  } catch (error) {
    hsBody = String(error).slice(0, 500);
    console.error("HubSpot form submission error", hsBody);
  }
  if (db && leadId) {
    try {
      await db.prepare("UPDATE leads SET hubspot_status = ?, hubspot_body = ? WHERE id = ?").bind(hsStatus, hsBody, leadId).run();
    } catch (error) {
      console.error("Lead backup update failed", String(error));
    }
  }
  const delivered = hsStatus >= 200 && hsStatus < 300;
  // If HubSpot refused it but the backup row exists, the lead is safe: still tell the visitor it worked.
  if (!delivered && !leadId) return bad("upstream", 502);
  return NextResponse.json({ ok: true, hubspot: hsStatus, saved: Boolean(leadId) }, { headers: { "Cache-Control": "no-store" } });
}
