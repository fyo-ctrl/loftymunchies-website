"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { COPY, FIELDS, type FieldName, type FormKind } from "@/content/forms";
import type { Locale } from "@/lib/routes";

declare global {
  interface Window {
    Cookiebot?: { consent?: { marketing?: boolean; statistics?: boolean }; renew?: () => void };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const INPUT_ATTRS: Partial<Record<FieldName, { type: string; autoComplete: string; inputMode?: "numeric" | "tel" | "email" }>> = {
  firstname: { type: "text", autoComplete: "given-name" },
  lastname: { type: "text", autoComplete: "family-name" },
  email: { type: "email", autoComplete: "email", inputMode: "email" },
  phone: { type: "tel", autoComplete: "tel", inputMode: "tel" },
  company: { type: "text", autoComplete: "organization" },
  numemployees: { type: "text", autoComplete: "off", inputMode: "numeric" },
  address: { type: "text", autoComplete: "street-address" },
  city: { type: "text", autoComplete: "address-level2" },
};

// GA4 events. Fired only when the visitor accepted statistics cookies (GA4 is loaded after that, and Consent
// Mode defaults stay denied otherwise), so nothing is queued or sent without consent.
function track(name: string, params: Record<string, string>) {
  if (typeof window === "undefined" || !window.Cookiebot?.consent?.statistics || !window.gtag) return;
  window.gtag("event", name, params);
}

const FORM_TYPE: Record<FormKind, string> = { snackbox: "snack_box", vending: "vending_quote", contact: "contact" };

function linkLocation(el: Element): string {
  if (el.closest("a.wa")) return "floating_button";
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  if (el.closest(".lead-error")) return "form_error";
  if (el.closest(".lead-form")) return "form";
  if (el.closest(".contact")) return "contact_card";
  if (el.closest("main")) return "page_content";
  return "other";
}

// HubSpot's tracking cookie, passed along only when the visitor has allowed marketing cookies.
function trackingToken(): string | undefined {
  if (!window.Cookiebot?.consent?.marketing) return undefined;
  const match = document.cookie.match(/(?:^|;\s*)hubspotutk=([a-f0-9]{32})/i);
  return match ? match[1] : undefined;
}

/**
 * Quote and contact form. Always rendered, whatever the cookie choice: it posts to our own /api/forms,
 * which relays to HubSpot's Forms Submission API from the server. No HubSpot script or cookie is loaded.
 */
export function LeadForm({
  kind,
  formId,
  locale,
  thankYou,
  consent,
  email,
  whatsapp,
}: {
  kind: FormKind;
  formId: string;
  locale: Locale;
  thankYou: string;
  consent: string;
  email: string;
  whatsapp: string;
}) {
  const copy = COPY[locale];
  const uid = useId();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const subject = kind === "vending" ? "Lofty vending enquiry" : kind === "snackbox" ? "Lofty snack box quote" : "Hello Lofty";

  useEffect(() => {
    if (status !== "success") return;
    const timer = window.setTimeout(() => window.location.assign(thankYou), 2200);
    return () => window.clearTimeout(timer);
  }, [status, thankYou]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    const next: Record<string, string> = {};
    const fields: Record<string, string> = {};
    for (const def of FIELDS[kind]) {
      const value = String(data.get(def.name) || "").trim();
      fields[def.name] = value;
      if (def.required && !value) next[def.name] = copy.required;
      else if (def.name === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) next.email = copy.invalidEmail;
      else if (def.name === "numemployees" && value && !/^\d{1,9}$/.test(value)) next.numemployees = copy.required;
    }
    const processing = data.get("processing") === "on";
    if (!processing) next.processing = copy.processRequired;
    setErrors(next);
    if (Object.keys(next).length) {
      const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formId,
          fields,
          processing,
          communications: data.get("communications") === "on",
          hutk: trackingToken(),
          pageUri: window.location.href.split("#")[0],
          pageName: document.title,
          website: String(data.get("website") || ""),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
      track("generate_lead", { form_type: FORM_TYPE[kind], site_language: locale === "pt-pt" ? "pt" : "en" });
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="form-card lead-form lead-done" role="status">
        <p className="lead-title">{copy.successTitle}</p>
        <p className="sub">{copy.success}</p>
      </div>
    );
  }

  return (
    <div className="form-card lead-form">
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <div className="lead-grid">
          {FIELDS[kind].map((def) => {
            const attrs = INPUT_ATTRS[def.name];
            const id = `${uid}-${def.name}`;
            const error = errors[def.name];
            const wide = kind === "contact" || def.name === "message" || def.name === "email" || def.name === "address";
            return (
              <div key={def.name} className={`field${wide ? " wide" : ""}`}>
                <label htmlFor={id}>
                  {copy.labels[def.name]}
                  {def.required ? <b aria-hidden="true">*</b> : null}
                </label>
                {def.name === "message" ? (
                  <textarea id={id} name={def.name} rows={4} required={def.required} aria-required={def.required} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} />
                ) : (
                  <input
                    id={id}
                    name={def.name}
                    type={attrs?.type || "text"}
                    autoComplete={attrs?.autoComplete}
                    inputMode={attrs?.inputMode}
                    required={def.required}
                    aria-required={def.required}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-e` : undefined}
                  />
                )}
                {error ? <em id={`${id}-e`} className="err">{error}</em> : null}
              </div>
            );
          })}
        </div>
        {/* Honeypot: hidden from people, tempting to bots */}
        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <p className="lead-legal">{copy.commsIntro}</p>
        <label className="check">
          <input type="checkbox" name="communications" />
          <span>{copy.comms}</span>
        </label>
        <p className="lead-legal">{copy.processIntro}</p>
        <label className="check">
          <input type="checkbox" name="processing" required aria-required="true" aria-invalid={errors.processing ? true : undefined} aria-describedby={errors.processing ? `${uid}-pe` : undefined} />
          <span>
            {copy.process}
            <b aria-hidden="true">*</b>
          </span>
        </label>
        {errors.processing ? <em id={`${uid}-pe`} className="err">{errors.processing}</em> : null}
        <p className="lead-legal">
          {copy.privacyBefore}
          <Link href={copy.privacyHref}>{copy.privacyLink}</Link>
          {copy.privacyAfter}
        </p>
        {status === "error" ? (
          <div className="lead-error" role="alert">
            <p className="lead-title">{copy.errorTitle}</p>
            <p>{copy.error}</p>
            <div className="ctas" style={{ marginTop: 12 }}>
              <a className="btn l s" href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>{email}</a>
              <a className="btn l s" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
          </div>
        ) : null}
        <button className="btn p lead-submit" type="submit" disabled={status === "sending"}>
          {status === "sending" ? copy.sending : copy.submit}
        </button>
      </form>
      {consent ? <p className="consent">{consent}</p> : null}
      <p className="lead-backup">
        {copy.backupIntro}{" "}
        <a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>{email}</a>
        {" · "}
        <a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
      </p>
    </div>
  );
}

export function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  // Contact-link clicks, site-wide (header, footer, floating button, forms and CMS-authored links).
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link) return;
      const href = (link.getAttribute("href") || "").trim().toLowerCase();
      const name = /^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href) ? "whatsapp_click" : href.startsWith("tel:") ? "phone_click" : href.startsWith("mailto:") ? "email_click" : "";
      if (!name) return;
      track(name, { link_location: linkLocation(link), site_language: window.location.pathname === "/pt" || window.location.pathname.startsWith("/pt/") ? "pt" : "en" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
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
