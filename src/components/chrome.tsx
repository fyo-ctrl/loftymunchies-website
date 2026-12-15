"use client";

import type { RichTextField } from "@prismicio/client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Rich } from "@/components/rich";
import type { Locale } from "@/lib/routes";

export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="57.07 47.12 58.83 85.85" fill="currentColor" aria-hidden="true">
      <path d="M 72.863281 64.214844 L 80.65625 64.214844 C 81.234375 64.214844 81.699219 64.683594 81.699219 65.257812 L 81.699219 74.054688 C 81.699219 74.632812 81.234375 75.101562 80.65625 75.101562 L 58.113281 75.101562 C 57.535156 75.101562 57.066406 74.632812 57.066406 74.054688 L 57.066406 48.535156 C 57.066406 47.957031 57.535156 47.488281 58.113281 47.488281 L 70.773438 47.488281 C 71.351562 47.488281 71.816406 47.957031 71.816406 48.535156 L 71.816406 63.167969 C 71.816406 63.746094 72.285156 64.214844 72.863281 64.214844 " />
      <path d="M 97.621094 61.265625 C 97.621094 64.398438 98.042969 65.429688 99.304688 65.429688 C 100.566406 65.429688 100.988281 64.398438 100.988281 61.265625 C 100.988281 58.132812 100.566406 57.097656 99.304688 57.097656 C 98.042969 57.097656 97.621094 58.132812 97.621094 61.265625 M 115.894531 61.265625 C 115.894531 71.011719 110.734375 75.40625 99.304688 75.40625 C 87.875 75.40625 82.714844 71.011719 82.714844 61.265625 C 82.714844 51.519531 87.875 47.121094 99.304688 47.121094 C 110.734375 47.121094 115.894531 51.519531 115.894531 61.265625 " />
      <path d="M 114.4375 86.824219 L 78.351562 86.824219 C 77.773438 86.824219 77.304688 87.289062 77.304688 87.867188 C 77.304688 88.445312 77.773438 88.914062 78.351562 88.914062 L 114.4375 88.914062 C 115.011719 88.914062 115.480469 89.378906 115.480469 89.957031 L 115.480469 97.292969 C 115.480469 97.871094 115.011719 98.339844 114.4375 98.339844 L 77.601562 98.339844 C 76.816406 98.339844 76.3125 99.175781 76.675781 99.871094 L 78.175781 102.722656 C 78.542969 103.421875 78.039062 104.253906 77.25 104.253906 L 58.113281 104.253906 C 57.535156 104.253906 57.066406 103.789062 57.066406 103.210938 L 57.066406 77.691406 C 57.066406 77.113281 57.535156 76.644531 58.113281 76.644531 L 114.4375 76.644531 C 115.011719 76.644531 115.480469 77.113281 115.480469 77.691406 L 115.480469 85.777344 C 115.480469 86.355469 115.011719 86.824219 114.4375 86.824219 " />
      <path d="M 104.21875 132.972656 L 89.945312 132.972656 C 89.367188 132.972656 88.898438 132.503906 88.898438 131.925781 L 88.898438 120.046875 C 88.898438 119.882812 88.859375 119.722656 88.785156 119.574219 L 79.496094 101.359375 C 79.140625 100.664062 79.648438 99.839844 80.429688 99.839844 L 95.671875 99.839844 C 96.210938 99.839844 96.664062 100.253906 96.710938 100.792969 L 97.417969 108.871094 L 98.519531 108.871094 L 99.226562 100.792969 C 99.273438 100.253906 99.726562 99.839844 100.269531 99.839844 L 113.773438 99.839844 C 114.554688 99.839844 115.0625 100.664062 114.707031 101.359375 L 105.378906 119.652344 C 105.304688 119.800781 105.265625 119.960938 105.265625 120.128906 L 105.265625 131.925781 C 105.265625 132.503906 104.796875 132.972656 104.21875 132.972656 " />
      <path d="M 84.476562 114.714844 L 80.097656 106.378906 C 79.914062 106.035156 79.558594 105.820312 79.171875 105.820312 L 58.113281 105.820312 C 57.535156 105.820312 57.066406 106.289062 57.066406 106.867188 L 57.066406 115.203125 C 57.066406 115.78125 57.535156 116.25 58.113281 116.25 L 61.621094 116.25 C 62.199219 116.25 62.667969 116.714844 62.667969 117.292969 L 62.667969 131.925781 C 62.667969 132.503906 63.132812 132.972656 63.710938 132.972656 L 76.371094 132.972656 C 76.949219 132.972656 77.417969 132.503906 77.417969 131.925781 L 77.417969 117.292969 C 77.417969 116.714844 77.886719 116.25 78.464844 116.25 L 83.550781 116.25 C 84.339844 116.25 84.84375 115.414062 84.476562 114.714844 " />
    </svg>
  );
}

// Saved language choice: the home page never redirects by browser language once this is set (src/middleware.ts).
function rememberLanguage(lang: "en" | "pt") {
  document.cookie = `lofty_lang=${lang}; Max-Age=31536000; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

type NavLink = { label: string; href: string; current: boolean };

export function Header({
  locale,
  homeHref,
  links,
  quoteLabel,
  snackLabel,
  snackHref,
  vendingLabel,
  vendingHref,
  alternateHref,
}: {
  locale: Locale;
  homeHref: string;
  links: NavLink[];
  quoteLabel: string;
  snackLabel: string;
  snackHref: string;
  vendingLabel: string;
  vendingHref: string;
  alternateHref: string;
}) {
  const [open, setOpen] = useState(false);
  const [quote, setQuote] = useState(false);
  const enCurrent = locale === "en-gb";
  // The root layout sets <html lang> on the first load only; keep it right after client-side EN/PT switches.
  useEffect(() => {
    document.documentElement.lang = enCurrent ? "en-GB" : "pt-PT";
  }, [enCurrent]);
  return (
    <nav className={open ? "nav-open" : undefined}>
      <Link className="logo" href={homeHref} aria-label="Lofty">
        <Logo />
      </Link>
      <ul>
        {links.map((item) => (
          <li key={item.href}>
            <Link className={item.current ? "is-current" : undefined} aria-current={item.current ? "page" : undefined} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          </li>
        ))}
        {/* Mobile only: the header quote button is hidden at phone widths, so the menu carries the same two targets */}
        <li className="m-quote">
          <span>{quoteLabel}</span>
          <Link href={snackHref} onClick={() => setOpen(false)}>{snackLabel}</Link>
          <Link href={vendingHref} onClick={() => setOpen(false)}>{vendingLabel}</Link>
        </li>
      </ul>
      <div className="navr">
        <span className="lang">
          {enCurrent ? <b>EN</b> : <Link href={alternateHref} onClick={() => rememberLanguage("en")}>EN</Link>}
          {" / "}
          {enCurrent ? <Link href={alternateHref} onClick={() => rememberLanguage("pt")}>PT</Link> : <b>PT</b>}
        </span>
        <div className="quote">
          <button className="btn p s" type="button" aria-expanded={quote} onClick={() => setQuote((value) => !value)}>
            {quoteLabel}
          </button>
          {quote ? (
            <div className="quote-menu">
              <Link href={snackHref} onClick={() => setQuote(false)}>{snackLabel}</Link>
              <Link href={vendingHref} onClick={() => setQuote(false)}>{vendingLabel}</Link>
            </div>
          ) : null}
        </div>
        <button className="burger" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          <i />
          <i />
          <i />
        </button>
      </div>
    </nav>
  );
}

export function Footer({
  copyright,
  entity,
  links,
  complaintsLabel,
  complaintsHref,
  notice,
  cookieLabel,
  instagram,
  linkedin,
}: {
  copyright: string;
  entity: string;
  links: { label: string; href: string }[];
  complaintsLabel: string;
  complaintsHref: string;
  notice: RichTextField | null;
  cookieLabel: string;
  instagram: string;
  linkedin: string;
}) {
  return (
    <footer className="site">
      <div>
        <div>{copyright}</div>
        {entity ? <div className="entity">{entity}</div> : null}
      </div>
      <div className="legal">
        {links.map((item) =>
          item.href.startsWith("http") ? (
            <a key={item.href} href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
          ) : (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ),
        )}
        {complaintsLabel && complaintsHref ? (
          <a href={complaintsHref} target="_blank" rel="noreferrer">{complaintsLabel}</a>
        ) : null}
        <button
          className="linkish"
          type="button"
          onClick={() => {
            const bot = (window as Window & { Cookiebot?: { renew?: () => void } }).Cookiebot;
            bot?.renew?.();
          }}
        >
          {cookieLabel}
        </button>
        {instagram ? <a href={instagram} target="_blank" rel="noreferrer">Instagram</a> : null}
        {linkedin ? <a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a> : null}
      </div>
      {notice ? <div className="notice"><Rich field={notice} mode="document" /></div> : null}
    </footer>
  );
}

export function WhatsApp({ href, label }: { href: string; label: string }) {
  // On phones the floating button sat on top of the map and the quote form fields. Hide it while
  // the map, a form or the footer is on screen; it comes back as soon as they scroll away.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const mq = window.matchMedia("(max-width:900px)");
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setHidden(mq.matches && visible.size > 0);
    });
    const watch = () => document.querySelectorAll("section.map, .lead-form, section#quote, section#contact, footer.site").forEach((el) => io.observe(el));
    watch();
    // forms and the map can mount after hydration
    const mo = new MutationObserver(() => watch());
    mo.observe(document.body, { childList: true, subtree: true });
    const onMq = () => setHidden(mq.matches && visible.size > 0);
    mq.addEventListener("change", onMq);
    return () => {
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);
  return (
    <a className={`wa${hidden ? " wa-hidden" : ""}`} href={href} target="_blank" rel="noreferrer" aria-label={label} aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.2c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.1c-2 0-3.9-.6-5.6-1.6l-.4-.2-4.1 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.7C5.2 9.7 10 5 16 5s10.8 4.8 10.8 10.7S21.9 26.1 16 26.1zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.4-.3-.5-.6-.7z" />
      </svg>
    </a>
  );
}
