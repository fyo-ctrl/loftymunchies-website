import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { PreviewToolbar } from "@/components/preview-toolbar";
import "./globals.css";

// Only double quotes: Next escapes single quotes inside inline scripts, which
// turned the old culture concatenation into a literal attribute value.
const COOKIEBOT = [
  "(function(){",
  "var p=location.pathname;",
  "var pt=p===\"/pt\"||p.indexOf(\"/pt/\")===0;",
  "document.documentElement.lang=pt?\"pt-PT\":\"en-GB\";",
  // no consent banner inside the Prismic Page Builder's slice simulator iframe, nor in preview sessions
  "if(p.indexOf(\"/slice-simulator\")===0||window.__LOFTY_PREVIEW__)return;",
  "var culture=pt?\"PT\":\"EN\";",
  "document.write(\"<script id=\\\"Cookiebot\\\" src=\\\"https://consent.cookiebot.com/uc.js\\\" data-cbid=\\\"2e2300ea-576b-4ef2-9657-365da9af5222\\\" data-blockingmode=\\\"auto\\\" data-culture=\\\"\"+culture+\"\\\" type=\\\"text/javascript\\\"></scr\"+\"ipt>\");",
  "})();",
].join("");

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://loftymunchies.com"),
  title: { default: "Lofty", template: "%s" },
  description: "Healthy Portuguese snacks for Lisbon workplaces. Weekly snack boxes and card-only vending machines.",
  applicationName: "Lofty",
  icons: { icon: "/favicon.svg" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${process.env.NEXT_PUBLIC_SITE_URL || "https://loftymunchies.com"}/#organization`,
    name: "Lofty",
    legalName: "MANDALA CROCANTE - UNIPESSOAL LDA",
    taxID: "518900029",
    url: "https://loftymunchies.com",
    email: "hello@loftymunchies.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Guarda-Mor 39, 2.º",
      postalCode: "1200-681",
      addressLocality: "Lisboa",
      addressCountry: "PT",
    },
  };
  // Preview sessions are editors only: skip Cookiebot so the banner doesn't cover the draft and
  // auto-blocking can't interfere with the Prismic toolbar. Analytics stays off without consent.
  const previewing = (await draftMode()).isEnabled;
  // Cloudflare Web Analytics: cookieless, so Cookiebot is told to leave it alone.
  const beaconToken = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: (previewing ? "window.__LOFTY_PREVIEW__=true;" : "") + COOKIEBOT }} />
      </head>
      <body>
        {children}
        <PreviewToolbar />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
        {beaconToken && !previewing ? (
          <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: beaconToken })} data-cookieconsent="ignore" />
        ) : null}
      </body>
    </html>
  );
}
