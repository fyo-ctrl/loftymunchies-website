# Lofty website: sitemap and Prismic slice plan (draft v2)

Draft for the Prismic rebuild, based on homepage Direction C (clean minimal premium). Routes, slice names and field lists are proposals to discuss, not final decisions. Example content in the mockups (brand count stat, testimonial) still needs real data.

**Pricing wording (applies to the whole site):** say "No installation fee" and describe "a simple monthly service & maintenance plan". Never say "free placement" or "free machine placement". Never show a price anywhere on the site: vending and snack boxes are always a tailored quote. Client quotes (testimonials) are not published for now.

---

## 1. Site-wide setup

| Item | Where | Notes |
|---|---|---|
| **Cookiebot banner** | First script in `<head>` on every page, EN and PT | `<script id="Cookiebot" src="https://consent.cookiebot.com/uc.js" data-cbid="2e2300ea-576b-4ef2-9657-365da9af5222" data-blockingmode="auto" type="text/javascript"></script>`. It must load before HubSpot, analytics and the WhatsApp widget so auto-blocking works. Set the banner language from the page locale (`data-culture="EN"` / `"PT"`). |
| **Cookiebot declaration** | Cookie Policy page only (EN `/cookies`, PT `/pt/politica-de-cookies`) | `<script id="CookieDeclaration" src="https://consent.cookiebot.com/2e2300ea-576b-4ef2-9657-365da9af5222/cd.js" type="text/javascript" async></script>`, rendered by the `CookieDeclaration` slice. |
| **HubSpot forms** | Inside the `HubSpotForm` slice (and the `CTABanner` form variation) | Three forms: (1) Snack box quote, (2) Vending host enquiry, (3) General contact. Embeds need marketing/statistics consent; until consent is given, show a fallback (email + WhatsApp link). |
| **Header / navigation** | Every page (`navigation` single type) | Logo · Snack boxes · Vending · Brands · About · FAQ · EN/PT toggle · "Get a quote" button (goes to the quote form). Burger menu on mobile. |
| **Footer** | Every page (`footer` single type) | © year Lofty · Mandala Crocante, Unipessoal Lda · Lisboa. Legal links: Terms/Termos, Privacy/Política de Privacidade, Cookies/Política de Cookies, Centro de Arbitragem, Livro de Reclamações (external link). Also email, Instagram/LinkedIn, and a "Cookie settings" link that reopens the Cookiebot banner (`Cookiebot.renew()`). |
| **WhatsApp button** | Floating, every page | Number set in `settings`. Treat as a consent-dependent third party if it loads any script. |
| **Locales** | Prismic locales `en-gb` (master) and `pt-pt` | Decided: the site is bilingual, with two Prismic locales. en-gb is the default (master) locale and pt-pt holds the linked Portuguese translation of every page, legal page and repeatable document (brand, faq_item, location, testimonial, navigation, footer, settings). EN routes have no prefix and PT routes sit under `/pt/...`. Add `hreflang` alternates. |

---

## 2. Pages and routes

| # | Page | EN route | PT route | Prismic type |
|---|---|---|---|---|
| 1 | Home | `/` | `/pt` | `homepage` (single) |
| 2 | Snack boxes | `/snack-boxes` | `/pt/caixas-de-snacks` | `page` (repeatable, uid) |
| 3 | Vending machines (for hosts) | `/vending` | `/pt/maquinas-de-vending` | `page` |
| 4 | Brands | `/brands` | `/pt/marcas` | `page` + `brand` docs |
| 4a | Brand detail (optional, phase 2) | `/brands/[uid]` | `/pt/marcas/[uid]` | `brand` (repeatable) |
| 5 | About | `/about` | `/pt/sobre` | `page` |
| 6 | FAQ / Contact | `/faq` (+ `/contact` anchor or redirect) | `/pt/faq` | `page` + `faq_item` docs |
| 7 | Terms | `/terms` | `/pt/termos` | `legal_page` |
| 8 | Privacy Policy | `/privacy` | `/pt/politica-de-privacidade` | `legal_page` |
| 9 | Cookie Policy | `/cookies` | `/pt/politica-de-cookies` | `legal_page` + CookieDeclaration slice |
| 10 | Centro de Arbitragem / ADR | `/dispute-resolution` | `/pt/centro-de-arbitragem` | `legal_page` |
| 11 | Livro de Reclamações | external link (livroreclamacoes.pt) | same | footer link only |
| 12 | Thank you (after a form) | `/thank-you` | `/pt/obrigado` | `page` (noindex) |
| 13 | 404 | `/404` | `/pt/404` | `page` |

Each row is one Prismic document in en-gb (default) with a linked pt-pt translation, so the EN/PT switch always lands on the same page. Legal page text comes from the drafts in the Drive folder "Lofty Website - Legal".

---

## 3. Slice library (reusable)

| Slice | Purpose | Main fields | Variations |
|---|---|---|---|
| **Hero** | Page opener with headline and CTAs | eyebrow, title (rich text, highlight span), body, primary CTA (label + link), secondary CTA, image (cut-out or photo), floating badges (repeatable: title, text, is_example flag), check items (repeatable text, e.g. "No installation fee") | `homeVisual` (gradient orb + machine), `imageRight`, `simple` (inner pages, no image) |
| **ProofStrip** | Client logos and key figures | label ("Snacking at"), client logos (repeatable: logo, name, link), stats (repeatable: value, label, is_example flag that shows an Example tag), example_label | `logosAndStats`, `logosOnly`, `statsOnly` |
| **ClaimMarquee** | Scrolling strip of brand claims | items (repeatable text), speed, colour | `default`, `onColour` |
| **OfferPanels** | The two offers side by side (snack boxes / vending) | eyebrow, title, intro; panels (repeatable: tag, image, title, body, bullets (rich text), primary CTA, secondary link) | `twoUp`, `single` (feature row on inner pages) |
| **BrandWall** | Logo grid or marquee of maker brands | eyebrow, title, intro, brands (content relationship to `brand`), footer note, CTA link | `marquee` (home), `grid` (Brands page, filterable by category) |
| **ClaimGrid** | 3–4 value props with icons | items (repeatable: icon/colour, title, text) | `four`, `three` |
| **HowItWorks** | Numbered steps | title, steps (repeatable: number, title, text, optional image) | `horizontal`, `vertical` |
| **PlanFeatures** | What the monthly service & maintenance plan covers | title, intro, features (repeatable: icon, title, text), note (e.g. "No installation fee"), CTA to a tailored quote. No price field: pricing is always a tailored quote | `default` |
| **Testimonial** | One quote or a carousel | quote, name, role, company, avatar, is_example flag (shows an "Example" tag) | `single`, `carousel` (relationship to `testimonial`) |
| **MachineMap** | Where Lofty machines are | title, intro, map image or embed, locations (relationship to `location`: name, area, type, status, coordinates), example_label | `listAndMap`, `mapOnly` |
| **FounderStory** | Founders photo and story | eyebrow, title, body, image, signature, CTA link | `imageLeft`, `imageRight` |
| **TeamGrid** | People / partners (About) | members (repeatable: photo, name, role) | `default` |
| **FAQ** | Accordion | eyebrow, title, intro, items (relationship to `faq_item` or inline repeatable Q/A), side card (title, email, WhatsApp) | `withContactCard`, `plain` |
| **CTABanner** | Closing call to action | title, body, CTA 1, CTA 2, visual (logo/gradient) | `twoButtons`, `withHubSpotForm` |
| **HubSpotForm** | Embedded HubSpot form | title, intro, form selector (snack box quote / vending enquiry / contact), HubSpot portal ID + form ID, consent note, fallback text | `inline`, `split` (text left, form right) |
| **ImageText** | General content block | title, rich text, image, CTA | `imageLeft`, `imageRight` |
| **Gallery** | Photos of machines, boxes, spaces | images (repeatable: image, caption) | `grid`, `carousel` |
| **LegalText** | Long legal copy | title, last updated date, rich text body, table of contents toggle | `default` |
| **CookieDeclaration** | Renders the Cookiebot declaration script | intro rich text (no other fields; the CBID is in `settings`) | `default` |

**Custom types:** `homepage` (single), `page` (repeatable), `legal_page` (repeatable), `brand` (name, logo SVG/PNG, logo on dark flag, category, origin town, short description, website, Instagram, permission confirmed flag, featured flag), `location` (name, area, type, status, lat/lng, is_example), `testimonial`, `faq_item` (question, answer, category: boxes/vending/general, order), `settings` (Cookiebot CBID, HubSpot portal ID, form IDs, WhatsApp number, email, socials, default SEO), `navigation`, `footer`. SEO fields (meta title, description, OG image, noindex) on every page type.

---

## 4. Page-by-page

### 4.1 Home (`/`, `/pt`)
1. **Hero** (`homeVisual`). Checks: "No installation fee", "Weekly restocks", "Local makers". CTAs: Explore snack boxes / Host a vending machine.
2. **ProofStrip** (`logosAndStats`). Client logos: IDEA Spaces, LACS, DeHouse, Venture X (real logos from their own sites). Stats: 8 machines in Lisbon (confirmed), weekly deliveries, 25+ local brands (example until confirmed).
3. **ClaimMarquee**
4. **OfferPanels** (`twoUp`). Snack boxes ("Request a box quote" goes to the snack box form) and vending ("No installation fee", "simple monthly service & maintenance plan", tailored quote, no price). Snack box copy: rotating savoury, sweet and functional mix, optional local drinks, colourful foldable crates.
5. **BrandWall** (`marquee`)
6. **ClaimGrid** (`four`)
7. **Testimonial** (`single`). Stays an example placeholder: client quotes are not published for now.
8. **MachineMap** (`listAndMap`). Headline "6 spaces, 8 machines" (confirmed). Six real locations as pins and list: IDEA Spaces São Sebastião, IDEA Spaces Palácio, DeHouse Picoas, Venture X Avenida da Liberdade, LACS Santos, LACS Conde d'Óbidos. Map drawn from OpenStreetMap data (river and main avenues) with pins at the real coordinates and leader lines where pins cluster; credit "Map data © OpenStreetMap contributors".
9. **FounderStory**
10. **FAQ** (`withContactCard`). First item: "What does a vending machine cost?" Answer: no installation fee; a simple monthly service & maintenance plan covers stocking, servicing, cleaning and monitoring; tailored quote; no price shown.
11. **CTABanner** (`twoButtons`). Links to the two quote forms.
- HubSpot: none embedded on Home (the CTAs link to the forms on the offer pages). Optional: the `withHubSpotForm` variation.
- Cookiebot: banner only.

### 4.2 Snack boxes (`/snack-boxes`)
1. **Hero** (`imageRight`). Snack box photo.
2. **HowItWorks**. Tell us your team size and office days; we tailor the mix; Monday delivery in colourful foldable crates, weekly or bi-weekly; new picks every 1-2 weeks; pause over holidays.
3. **ImageText** / **Gallery**. What's in a box: savoury, sweet and functional snacks from Portuguese makers, optional local healthy sodas and kombucha, optional coffee beans from a Lisbon roastery, dietary options. Seasonal variation: gift boxes.
4. **BrandWall** (`marquee`)
5. **Testimonial**
6. **FAQ** (`plain`). Filtered to the boxes category.
7. **HubSpotForm** (`split`). **Snack box quote form**: name, company, email, phone, team size, frequency (weekly/bi-weekly), in-office days, drinks or coffee add-on, dietary needs, delivery area, message, consent.

### 4.3 Vending machines, for hosts (`/vending`)
1. **Hero** (`imageRight`). Machine photo. Checks: "No installation fee", "Weekly restocks", "Remote monitoring" (telemetry), "Card payments, no cash needed".
2. **ClaimGrid** (`three`). Why host a Lofty machine.
3. **HowItWorks**. Enquiry, site check, installation, restocks.
4. **PlanFeatures**. The monthly service & maintenance plan (stocking, servicing, cleaning, monitoring), "No installation fee". No price shown: every space gets a tailored quote.
5. **ProofStrip** (`logosOnly`). Current hosts: IDEA Spaces, LACS, DeHouse, Venture X.
6. **MachineMap**
7. **Gallery**. Machines in place.
8. **FAQ** (`plain`). Filtered to the vending category (space fit, footfall, power, card-only payments, plan).
9. **HubSpotForm** (`split`). **Vending host enquiry form**: name, company/space, email, phone, address/area, type of space, approximate daily footfall, message, consent.

### 4.4 Brands (`/brands`)
1. **Hero** (`simple`)
2. **BrandWall** (`grid`). All `brand` docs, filter by category.
3. **ImageText**. How we choose makers. A "Become a Lofty brand" link could point to the contact form with a "brand" topic.
4. **CTABanner**
- Optional phase 2: brand detail pages (`brand` type) with **ImageText** and **Gallery**.

### 4.5 About (`/about`)
1. **Hero** (`simple`)
2. **FounderStory**
3. **ClaimGrid**. Values.
4. **TeamGrid** (optional)
5. **Gallery**
6. **CTABanner**

### 4.6 FAQ / Contact (`/faq`)
1. **Hero** (`simple`)
2. **FAQ** (`plain`). All categories, grouped.
3. **HubSpotForm** (`split`). **General contact form**: name, email, topic (snack boxes / vending / brand / press / other), message, consent. Side text: email + WhatsApp.

### 4.7 Legal pages (EN + PT)
- Terms / Termos: **LegalText**
- Privacy Policy / Política de Privacidade: **LegalText**. Must list HubSpot (forms/CRM) and Cookiebot as processors.
- Cookie Policy / Política de Cookies: **LegalText** + **CookieDeclaration** (Cookiebot declaration script).
- Centro de Arbitragem / Dispute resolution: **LegalText**
- Livro de Reclamações: external footer link
- Source drafts: Drive folder "Lofty Website - Legal".

### 4.8 Utility
- Thank you: **Hero** (`simple`) + **CTABanner**. noindex. Use it as the form redirect for conversion tracking (after consent).
- 404: **Hero** (`simple`)

---

## 5. Where HubSpot and Cookiebot go (summary)

| Page | HubSpot form | Cookiebot |
|---|---|---|
| All pages | none by default | Banner script, first in `<head>` |
| Snack boxes | Snack box quote | Banner |
| Vending | Vending host enquiry | Banner |
| FAQ / Contact | General contact | Banner |
| Home | none (CTAs link to the forms); optional `CTABanner` form variation | Banner |
| Cookie Policy (EN/PT) | none | Banner + **Declaration** script |

---

## 6. Open questions
- Resolved: pricing is a "tailored quote" everywhere; no price is shown on any page.
- Real figure for the brands count (machines = 8 is confirmed) (machine locations are confirmed: 6 spaces). The testimonial stays a placeholder; client quotes are not published.
- Logo permission from each brand before publishing the brand wall.
- Final URL slugs. Resolved: en-gb is the default locale, pt-pt the second.
- HubSpot portal ID and form IDs (create the three forms in HubSpot).
