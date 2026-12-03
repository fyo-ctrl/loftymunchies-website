# Lofty

Marketing site for [loftymunchies.com](https://www.loftymunchies.com). Healthy Portuguese dry snacks for Lisbon workplaces: curated snack boxes and card-only vending machines. Lofty does not sell fresh food or lunches.

The company is **MANDALA CROCANTE - UNIPESSOAL LDA**, NIF 518900029, Rua Guarda-Mor 39, 2.º, 1200-681 Lisboa. Contact: hello@loftymunchies.com.

English (`en-gb`) is the default locale at `/`. Portuguese (`pt-pt`) lives under `/pt`. The language switch goes to the matching page.

## Stack

- Next.js 15 App Router, TypeScript
- Prismic (`@prismicio/client`, `@prismicio/react`, `@prismicio/next`) with Slice Machine models in `customtypes/` and `slices/`
- Repository: [292cbe87](https://292cbe87.prismic.io/). The Content API is public, so the site reads published documents without a token.
- Hosting: Cloudflare Workers via the OpenNext adapter (`@opennextjs/cloudflare`), not Vercel.

Every page has seed content in `src/content/seed.ts`. The site renders in full before any Prismic document exists. When a document is published, that document replaces the seed for that page.

`reference/design/` is the approved Direction C mock (not deployed). Only the assets the site uses are copied into `public/`.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Portuguese is at http://localhost:3000/pt.

```bash
npm run lint
npm run typecheck
npm run build
```

`npm run preview` builds with OpenNext and serves the Worker locally in workerd. `npm run deploy` builds and deploys. Both need the Cloudflare resources in [Deploy](#deploy-on-cloudflare) to exist before a real deploy.

## Environment variables

Copy `.env.example`. None of these are required for the seed site to render.

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Worker / local | Canonical URL, sitemap, Open Graph. Defaults to `https://www.loftymunchies.com`. |
| `NEXT_PUBLIC_HUBSPOT_PORTAL_ID` | Worker / local | HubSpot portal ID. Production default `147844553` (EU). |
| `NEXT_PUBLIC_HUBSPOT_REGION` | Worker / local | HubSpot region. Production default `eu1`. |
| `NEXT_PUBLIC_HUBSPOT_FORM_SNACKBOX` | Worker / local | Snack box quote form. Production default `f7c3630e-cc3e-4716-b978-58a22a4f10f4`. |
| `NEXT_PUBLIC_HUBSPOT_FORM_VENDING` | Worker / local | Vending host enquiry form. Production default `bff5c1f3-84a4-4e0e-8c94-bad11ad80e66`. |
| `NEXT_PUBLIC_HUBSPOT_FORM_CONTACT` | Worker / local | General contact form. Production default `b6e98ebc-a557-4a50-9936-5b5eb3dd9084`. |
| `NEXT_PUBLIC_GA_ID` | Worker / local | GA4 measurement ID. Omitted entirely when unset. Loaded only after Cookiebot statistics consent. |
| `PRISMIC_REVALIDATE_SECRET` | Worker secret | Protects `POST /api/revalidate`. |
| `PRISMIC_WRITE_TOKEN` | Your machine only | Permanent write token for `npm run migrate`. Do not put this on the Worker. |
| `PRISMIC_ACCESS_TOKEN` | Optional | The Content API is public. Set this only if the repository is later made private. |

HubSpot IDs are read from the slice, then the `settings` document, then these env vars. If none are set, or until the visitor allows marketing cookies, the form is an email and WhatsApp fallback to hello@loftymunchies.com. After consent the page loads HubSpot’s v4 embed (`https://js-<region>.hsforms.net/forms/embed/<portalId>.js`) once per portal. A submit message (`hsFormCallback` / `onFormSubmitted`) sends the visitor to the thank-you page. If that message does not arrive from a v4 form, set the thank-you redirect on the form in HubSpot (English `/thank-you`, Portuguese `/pt/obrigado`). GA4 waits for statistics consent.

Cookiebot (`data-cbid="2e2300ea-576b-4ef2-9657-365da9af5222"`) is the first script on every page. The cookie declaration script is only on the cookie policy pages.

Set Worker variables in the Cloudflare dashboard or with Wrangler. Use a secret for `PRISMIC_REVALIDATE_SECRET`:

```bash
npx wrangler secret put PRISMIC_REVALIDATE_SECRET
```

Public `NEXT_PUBLIC_*` values are inlined at build time. Set them in the Workers Builds environment (or `.env.local` before `npm run deploy`) so the build can see them. They are not secret.

## Prismic models

Models live in the repo:

- Custom types: `homepage`, `page`, `legal_page`, `brand`, `location`, `testimonial`, `faq_item`, `settings`, `navigation`, `footer`
- Slices: Hero, ProofStrip, ClaimMarquee, OfferPanels, BrandWall, ClaimGrid, HowItWorks, PlanFeatures, Testimonial, MachineMap, FounderStory, TeamGrid, FAQ, CTABanner, HubSpotForm, ImageText, Gallery, LegalText, CookieDeclaration

`slicemachine.config.json` points at repository `292cbe87`.

Push the models with Slice Machine:

```bash
npm run slicemachine
```

Sign in, open the changes screen, and push to `292cbe87`. The same push from the Prismic CLI, once you are logged in, is:

```bash
npx prismic login
npx prismic push
```

Slice Machine is the path this repo is set up for. `prismic push` is the CLI equivalent if that command is available in your Prismic CLI. There is no write token in this environment, so the models are committed here and still need that push.

Preview routes:

- `/api/preview`
- `/api/exit-preview`
- `/slice-simulator`

In Prismic, set the preview route to `https://www.loftymunchies.com/api/preview`.

## Seed the repository

`npm run migrate` reads `PRISMIC_WRITE_TOKEN`, uploads the images in `public/`, and creates every seed document in `en-gb` and `pt-pt`, linked as translations. Legal bodies come from the approved drafts in `src/content/legal-src/`, converted with `@prismicio/migrate` (`htmlAsRichText`). The script then publishes the migration release. Regenerate the committed rich text with `node scripts/compile-legal.mjs` after editing a draft.

```bash
export PRISMIC_WRITE_TOKEN=...   # permanent token with write access, not committed
npm run migrate
```

Run it after the models have been pushed. If a document with the same UID (or the same singleton) already exists in that locale, the script updates it instead of creating a duplicate.

No testimonial is seeded. The Testimonial slice stays in the models and renders nothing until a real quote is published. The “25+ local brands” figure is marked as an example until the count is confirmed. Eight machines and the six locations are real.

Brand documents are seeded with `permission_confirmed` on, because the approved design shows those logos. Uncheck a brand in Prismic to take it off the wall.

## Deploy on Cloudflare

The Worker name is `lofty` (`wrangler.jsonc`). A manual preview is already deployed at https://lofty.loftymunchies.workers.dev. Pages are statically generated. Publishing in Prismic updates the live site through on-demand revalidation, not a rebuild.

R2 cannot be enabled on this account without a paid subscription, so the incremental page cache uses Workers KV (`NEXT_INC_CACHE_KV`). Tag revalidation uses D1 (`NEXT_TAG_CACHE_D1`, database `lofty-tag-cache`). Durable Objects are not used. Switch the cache back to R2 in `open-next.config.ts` once R2 is enabled.

The committed ids are the ones on the preview account:

- KV namespace `ff416ea751fd4733b307dcedb1644006`
- D1 database `7f630b01-6de6-49bc-968f-fe7784996abe`

`NEXT_PUBLIC_SITE_URL` in `wrangler.jsonc` is the workers.dev preview. Change it to `https://www.loftymunchies.com` when the custom domain is attached. `NEXT_PUBLIC_*` values are inlined at build time, so set them before `npm run deploy`.

To recreate the resources on another account:

```bash
npx wrangler login
npx wrangler kv namespace create NEXT_INC_CACHE_KV
npx wrangler d1 create lofty-tag-cache
```

Put the new KV `id` and D1 `database_id` into `wrangler.jsonc`.

Create the tag table (the deploy command also tries to create it):

```bash
npx wrangler d1 execute lofty-tag-cache --remote --command \
  "CREATE TABLE IF NOT EXISTS revalidations (tag TEXT NOT NULL, revalidatedAt INTEGER NOT NULL, stale INTEGER, expire INTEGER default NULL, UNIQUE(tag) ON CONFLICT REPLACE);"
```

A dry-run of this build uploads about 1 MB gzipped, under the free-plan script limit. `npm run deploy` builds and uploads.

### Workers Builds from GitHub

1. In the Cloudflare dashboard, Workers & Pages → Create → Import a repository → `loftymunchies-website`.
2. Build command: `npx opennextjs-cloudflare build` (or `npm run deploy` if the build environment should also deploy). For Workers Builds, set the deploy command to `npx opennextjs-cloudflare deploy` and the build command to `npx opennextjs-cloudflare build`.
3. Add the `NEXT_PUBLIC_*` variables and `PRISMIC_REVALIDATE_SECRET` to the build environment. `NEXT_PUBLIC_*` must be present at build time.
4. Production branch: `main`.

### Custom domain

After the Worker deploys, add the custom domain `loftymunchies.com` and `www.loftymunchies.com` on the Worker (Workers → lofty → Settings → Domains). Cloudflare will show the nameservers for the zone.

### Point GoDaddy DNS at Cloudflare

DNS for loftymunchies.com is at GoDaddy today.

1. Add the site in the Cloudflare dashboard (Websites → Add a site) if the zone does not exist yet. Choose the Free plan.
2. Cloudflare scans existing records. Keep the mail records (MX, and any SPF/DKIM TXT records). Do not delete email DNS.
3. Cloudflare gives two nameservers, like `ada.ns.cloudflare.com` and `bob.ns.cloudflare.com`.
4. In GoDaddy: Domain → loftymunchies.com → Nameservers → Change → I’ll use my own nameservers → paste the two Cloudflare nameservers → Save.
5. Wait for the nameserver change to finish (often under an hour, sometimes longer). Cloudflare emails when the zone is active.
6. Attach `loftymunchies.com` and `www` to the Worker as custom domains. Redirect the apex to `www`, or the other way around, in Cloudflare (Bulk Redirects or a Redirect Rule). The site’s canonical host is `https://www.loftymunchies.com`.

Do not leave the website on a GoDaddy A record pointing elsewhere once the nameservers have moved. The Worker custom domain creates the right records inside Cloudflare.

## Prismic webhook

In the Prismic repository, Settings → Webhooks → Create:

- URL: `https://www.loftymunchies.com/api/revalidate`
- Secret: the same value as `PRISMIC_REVALIDATE_SECRET`

The route accepts the secret as `Authorization: Bearer <secret>`, the header `x-prismic-secret`, or a JSON field `secret` (what Prismic sends). It checks the secret with a SHA-256 compare, then calls `revalidateTag("prismic")` and `revalidatePath` for every page. The next request renders published content into the KV incremental cache.

Triggers: document publish and unpublish are enough.

## Content rules baked into the seed

- “No installation fee.” Never “free placement.”
- Vending and snack boxes are always a tailored quote. No prices anywhere.
- Eight machines. Card payments only. Stock is tracked remotely.
- Clients named: LACS, IDEA Spaces, DeHouse, Venture X. Regus is not mentioned.
- Machines: IDEA Spaces São Sebastião, IDEA Spaces Palácio, LACS Santos, LACS Conde d'Óbidos, Venture X Avenida da Liberdade, DeHouse Picoas.
- Footer links to the [Livro de Reclamações](https://www.livroreclamacoes.pt). No IBAN and no personal NIFs are published.

## Legal pages

Privacy, cookies, terms and dispute resolution use the approved drafts in `src/content/legal-src/`. The draft banner and the remaining bracketed placeholders are still visible, and those four pages are `noindex` until that field is switched off in Prismic. `[HOSTING PROVIDER]` is filled in as Cloudflare, Inc. The footer uses the public link row and the short dispute notice from the drafts. The footer notes file is an internal setup guide and is not published.

## Routes

| Page | English | Portuguese |
|---|---|---|
| Home | `/` | `/pt` |
| Snack boxes | `/snack-boxes` | `/pt/caixas-de-snacks` |
| Vending | `/vending` | `/pt/maquinas-de-vending` |
| Brands | `/brands` | `/pt/marcas` |
| Brand | `/brands/[uid]` | `/pt/marcas/[uid]` |
| About | `/about` | `/pt/sobre` |
| FAQ / contact | `/faq` (`/contact` redirects here) | `/pt/faq` |
| Thank you | `/thank-you` | `/pt/obrigado` |
| Privacy | `/privacy` | `/pt/politica-de-privacidade` |
| Cookies | `/cookies` | `/pt/politica-de-cookies` |
| Terms | `/terms` | `/pt/termos` |
| Dispute resolution | `/dispute-resolution` | `/pt/centro-de-arbitragem` |
