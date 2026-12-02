"use client";

import { useEffect, useId, useState } from "react";

type FormKind = "snackbox" | "vending" | "contact";

declare global {
  interface Window {
    Cookiebot?: { consent?: { marketing?: boolean; statistics?: boolean }; renew?: () => void };
    hbspt?: { forms: { create: (options: Record<string, unknown>) => void } };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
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
  const target = useId().replace(/:/g, "");
  const [ready, setReady] = useState(false);
  const canEmbed = Boolean(portalId && formId);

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
    const mount = () => {
      window.hbspt?.forms.create({
        region: region || "eu1",
        portalId,
        formId,
        target: `#${target}`,
        onFormSubmitted: () => {
          window.location.href = thankYou;
        },
      });
    };
    if (window.hbspt) {
      mount();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://js.hsforms.net/forms/embed/v2.js";
    script.async = true;
    script.onload = mount;
    document.body.appendChild(script);
  }, [ready, canEmbed, portalId, formId, region, target, thankYou]);

  if (ready && canEmbed) {
    return (
      <div className="form-card" id={kind === "contact" ? undefined : undefined}>
        <div id={target} />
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
      const script = document.createElement("script");
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
      script.async = true;
      document.head.appendChild(script);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", id);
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
