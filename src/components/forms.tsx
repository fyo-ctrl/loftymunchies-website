"use client";

import { useEffect, useRef, useState } from "react";

type FormKind = "snackbox" | "vending" | "contact";

declare global {
  interface Window {
    Cookiebot?: { consent?: { marketing?: boolean; statistics?: boolean }; renew?: () => void };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const hubspotScripts = new Set<string>();
const thankYouByForm = new Map<string, string>();
let hubspotListener = false;

// Developer (raw HTML) embed: the form renders in our page instead of HubSpot's
// cross-origin iframe, so the --hsf-* variables in globals.css can style it.
function hubspotSrc(region: string, portalId: string) {
  const safe = region.replace(/[^a-z0-9]/gi, "") || "eu1";
  return `https://js-${safe}.hsforms.net/forms/embed/developer/${portalId}.js`;
}

// How long to wait for the form to render before showing the email/WhatsApp card.
const RENDER_TIMEOUT_MS = 12000;

function formIdFromMessage(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const record = data as { id?: unknown; formId?: unknown; data?: { formId?: unknown; id?: unknown } };
  const candidate = record.formId ?? record.id ?? record.data?.formId ?? record.data?.id;
  return typeof candidate === "string" ? candidate : undefined;
}

function isHubSpotSubmit(data: unknown) {
  if (typeof data === "string") return data.includes("onFormSubmitted");
  if (!data || typeof data !== "object") return false;
  const record = data as { type?: unknown; eventName?: unknown };
  return record.eventName === "onFormSubmitted" && (record.type === "hsFormCallback" || record.type == null || typeof record.type === "string");
}

function redirectAfterSubmit(formId: string | undefined) {
  const target = (formId && thankYouByForm.get(formId)) || (thankYouByForm.size === 1 ? [...thankYouByForm.values()][0] : undefined);
  if (target) window.location.assign(target);
}

function onHubSpotMessage(event: MessageEvent) {
  if (!isHubSpotSubmit(event.data)) return;
  redirectAfterSubmit(formIdFromMessage(event.data));
}

// Forms from the updated editor announce a successful submission with a window event.
function onHubSpotSuccess(event: Event) {
  const detail = (event as CustomEvent<{ formId?: unknown }>).detail;
  redirectAfterSubmit(typeof detail?.formId === "string" ? detail.formId : undefined);
}

function watchThankYou(formId: string, thankYou: string) {
  thankYouByForm.set(formId, thankYou);
  if (!hubspotListener) {
    window.addEventListener("message", onHubSpotMessage);
    window.addEventListener("hs-form-event:on-submission:success", onHubSpotSuccess);
    hubspotListener = true;
  }
  return () => {
    if (thankYouByForm.get(formId) === thankYou) thankYouByForm.delete(formId);
    if (thankYouByForm.size === 0 && hubspotListener) {
      window.removeEventListener("message", onHubSpotMessage);
      window.removeEventListener("hs-form-event:on-submission:success", onHubSpotSuccess);
      hubspotListener = false;
    }
  };
}

function ensureHubSpotScript(src: string) {
  if (hubspotScripts.has(src) || document.querySelector(`script[data-lofty-hubspot="${src}"]`)) {
    hubspotScripts.add(src);
    return;
  }
  const script = document.createElement("script");
  script.src = src;
  script.defer = true;
  script.dataset.loftyHubspot = src;
  document.head.appendChild(script);
  hubspotScripts.add(src);
}

function marketingAllowed() {
  return Boolean(window.Cookiebot?.consent?.marketing);
}

export function HubSpotEmbed({
  kind,
  portalId,
  formId,
  region,
  thankYou,
  consent,
  fallback,
  email,
  whatsapp,
}: {
  kind: FormKind;
  portalId: string;
  formId: string;
  region: string;
  thankYou: string;
  consent: string;
  fallback: string;
  email: string;
  whatsapp: string;
}) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const canEmbed = Boolean(portalId && formId);
  const safeRegion = region || "eu1";

  useEffect(() => {
    const sync = () => setReady(marketingAllowed());
    sync();
    window.addEventListener("CookiebotOnAccept", sync);
    window.addEventListener("CookiebotOnConsentReady", sync);
    return () => {
      window.removeEventListener("CookiebotOnAccept", sync);
      window.removeEventListener("CookiebotOnConsentReady", sync);
    };
  }, []);

  useEffect(() => {
    if (!ready || !canEmbed) return;
    ensureHubSpotScript(hubspotSrc(safeRegion, portalId));
    const stopWatching = watchThankYou(formId, thankYou);
    // If HubSpot never renders the form (blocked script, outage), fall back to email/WhatsApp.
    const timer = window.setTimeout(() => {
      if (!holder.current?.querySelector("form, .hsfc-Renderer")) setFailed(true);
    }, RENDER_TIMEOUT_MS);
    return () => {
      window.clearTimeout(timer);
      stopWatching();
    };
  }, [ready, canEmbed, portalId, formId, safeRegion, thankYou]);

  if (ready && canEmbed && !failed) {
    return (
      <div className="form-card hs-card">
        <div ref={holder} className="hs-form-html" data-region={safeRegion} data-form-id={formId} data-portal-id={portalId} />
        {consent ? <p className="consent">{consent}</p> : null}
      </div>
    );
  }

  const subject = kind === "vending" ? "Lofty vending enquiry" : kind === "snackbox" ? "Lofty snack box quote" : "Hello Lofty";
  return (
    <div className="form-card">
      <p className="sub" style={{ marginBottom: 18 }}>{fallback}</p>
      <div className="ctas" style={{ marginTop: 0 }}>
        <a className="btn p" href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>{email}</a>
        <a className="btn l" href={whatsapp}>WhatsApp</a>
      </div>
      {consent ? <p className="consent">{consent}</p> : null}
    </div>
  );
}

export function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  useEffect(() => {
    if (!id) return;
    let loaded = false;
    const load = () => {
      if (loaded || !window.Cookiebot?.consent?.statistics) return;
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      // gtag.js only reads Arguments objects from the dataLayer, so this must push `arguments`, not an array.
      if (!window.gtag) {
        window.gtag = function gtag() {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer?.push(arguments);
        };
      }
      const marketing = Boolean(window.Cookiebot?.consent?.marketing);
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: marketing ? "granted" : "denied",
        ad_user_data: marketing ? "granted" : "denied",
        ad_personalization: marketing ? "granted" : "denied",
      });
      window.gtag("js", new Date());
      window.gtag("config", id);
      const script = document.createElement("script");
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
      script.async = true;
      script.setAttribute("data-cookieconsent", "statistics");
      document.head.appendChild(script);
    };
    load();
    window.addEventListener("CookiebotOnAccept", load);
    window.addEventListener("CookiebotOnConsentReady", load);
    return () => {
      window.removeEventListener("CookiebotOnAccept", load);
      window.removeEventListener("CookiebotOnConsentReady", load);
    };
  }, [id]);
  return null;
}
