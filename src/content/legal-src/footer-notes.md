**DRAFT: for review by accountant or lawyer before publishing**

# Footer links and setup notes

*Internal setup guide for the new loftymunchies.com (Prismic \+ Next.js). Prepared \[DATE\]. Not for publication.*

## 1\. Footer links

Show these links in the footer of every page, in this order, separated by "\|". The Portuguese labels follow the reference layout; use the EN labels on the English version of the site.

| PT label | EN label | Link (suggested slug, confirm with developer) |
| :---- | :---- | :---- |
| POLÍTICA DE PRIVACIDADE | PRIVACY POLICY | /pt/politica-de-privacidade · /privacy-policy |
| POLÍTICA DE COOKIES | COOKIE POLICY | /pt/politica-de-cookies · /cookie-policy |
| TERMOS E CONDIÇÕES | TERMS AND CONDITIONS | /pt/termos-e-condicoes · /terms-and-conditions |
| CENTRO DE ARBITRAGEM | ARBITRATION CENTRE | [https\://www\.centroarbitragemlisboa.pt](https://www.centroarbitragemlisboa.pt) (open in new tab) |
| LIVRO DE RECLAMAÇÕES | COMPLAINTS BOOK | [https\://www\.livroreclamacoes.pt](https://www.livroreclamacoes.pt) (open in new tab), **only after registration is complete** |

PT footer line: POLÍTICA DE PRIVACIDADE \| POLÍTICA DE COOKIES \| TERMOS E CONDIÇÕES \| CENTRO DE ARBITRAGEM \| LIVRO DE RECLAMAÇÕES

EN footer line: PRIVACY POLICY \| COOKIE POLICY \| TERMS AND CONDITIONS \| ARBITRATION CENTRE \| COMPLAINTS BOOK

Also add to the footer:

- A **"Cookie settings" / "Definições de cookies"** link so visitors can change consent at any time. Link target: `javascript:Cookiebot.renew()`.  
- The short dispute resolution text (version B of the "Consumer Dispute Resolution" / "Resolução Alternativa de Litígios" doc), which also names the Consumer Portal: [https\://www\.consumidor.gov.pt](https://www.consumidor.gov.pt).  
- Company identification line: MANDALA CROCANTE \- UNIPESSOAL LDA · NIF 518900029 · Rua Guarda-Mor, 39, 2.º andar, 1200-681 Lisboa · [hello@loftymunchies.com](mailto:hello@loftymunchies.com)  
- The Livro de Reclamações logo, linking to [www\.livroreclamacoes.pt](http://www.livroreclamacoes.pt), once registered (see section 3). The law requires the link to be shown in a visible and prominent place on the website.

Note: the EU Online Dispute Resolution (ODR) platform link that older Portuguese sites show is no longer needed. The EU ODR platform was shut down in July 2025, so don't add it. \[Lawyer to confirm.\]

## 2\. Cookiebot setup

**Banner script.** Place this as the very **first script in the `<head>`** of every page, before Google Analytics, HubSpot or any other script, so Cookiebot can block cookies until the visitor consents:

`<script id="Cookiebot" src="https://consent.cookiebot.com/uc.js" data-cbid="2e2300ea-576b-4ef2-9657-365da9af5222" data-blockingmode="auto" type="text/javascript"></script>`

**Cookie declaration (table).** Place this in the body of the Cookie Policy pages (EN and PT), where the cookie table should appear:

`<script id="CookieDeclaration" src="https://consent.cookiebot.com/2e2300ea-576b-4ef2-9657-365da9af5222/cd.js" type="text/javascript" async></script>`

**Developer notes (to check with the developer):**

- In Next.js, add the banner script directly in the root layout `<head>` (or with `next/script` and `strategy="beforeInteractive"`) so it loads before everything else. Don't let it load lazily.  
- Load Google Analytics 4 and the HubSpot tracking code so that Cookiebot's auto-blocking can see them (standard script tags), or label them manually: GA4 with `data-cookieconsent="statistics"`, HubSpot with `data-cookieconsent="marketing"`. If you use Google Tag Manager or gtag, also turn on Google Consent Mode v2.  
- In the Cookiebot dashboard: add loftymunchies.com (and the www version) as domains, enable Portuguese and English languages, and run a scan after launch so the cookie declaration is filled in.  
- HubSpot forms: if the forms are HubSpot embeds, make sure they still show (or show a fallback contact email) when marketing cookies are rejected.

## 3\. How to register Lofty on the electronic Livro de Reclamações

*Checked on 30 Nov 2026 against the Direção-Geral da Economia (DGE, dgeconomia.gov.pt) page and up-to-date guides (Oct 2026). Confirm the screens on the platform when you do it, since the portal wording can change.*

**Why:** Any business that sells goods or services to consumers must be registered on the electronic Livro de Reclamações platform. That includes a business with a website that presents its products or services. Lofty sells to consumers through its vending machines, so it is covered. Registration is free.

**Before you start, have ready:**

- Company NIF (518900029) and the company's **Portal das Finanças (AT) password**, which your accountant usually has.  
- Company name, registered address and contacts.  
- Economic activity / sector (CAE codes, which you can find on the certidão permanente or ask the accountant).  
- The **regulator or inspection authority** for the activity. For food retail and vending this is normally **ASAE**. \[Confirm with accountant.\] Only select the authorities that actually regulate the activity.  
- The email address where complaints will arrive. Use one that someone reads every day, e.g. [hello@loftymunchies.com](mailto:hello@loftymunchies.com).  
- Details of any establishments, if applicable.

**Steps:**

1. Go to [**https\://www\.livroreclamacoes.pt**](https://www.livroreclamacoes.pt) and choose **"Fornecedor de bens / Prestador de serviços"** (supplier of goods / service provider), then **"Registo de operador"**. The DGE also points directly to [https\://www\.livroreclamacoes.pt/registar](https://www.livroreclamacoes.pt/registar).  
2. **Authenticate with the Portal das Finanças credentials** (company NIF and AT password). This confirms the business's identity.  
3. **Fill in the registration form:** company name, activity and sector, regulator(s), address and contacts, NIF, establishments (if any), and the email for receiving complaints.  
4. **Submit** the form. The platform checks the information. You'll get an **email with login credentials / activation**. Follow it and set your password.  
5. Once approved, **log in to the reserved area** (with the registered email and password). Here you can see and answer complaints, view history and update company details. Registration includes **25 free electronic complaint sheets**. More can be bought from the INCM online shop in packs of 25, 250, 500 or 1,500.  
6. **Show it on the website:** add the Livro de Reclamações link and logo in a visible and prominent place (the footer link above plus the logo). This is required by article 5.º-B of Decree-Law 156/2005. Follow the Direção-Geral do Consumidor (DGC) rules for using the logo. Then remove the "registration pending" notes from the T\&Cs and dispute resolution texts.  
7. **After registration:** complaints go automatically to the registered email and to the regulator. Reply to the consumer by email within **15 working days**, and upload a copy of the reply (PDF) on the platform so the regulator can see it. Keep the company details up to date if the address, activity or name changes.

**Help:** technical support line for the platform 217 998 010\. DGE helpline (questions about whether you're covered) 21 781 08 75\. More info at [www\.consumidor.gov.pt](http://www.consumidor.gov.pt).

**Ask the accountant:** whether Lofty also needs a **physical** complaints book (livro de reclamações em papel), for example for the registered office or at the vending locations. The physical book is required for establishments open to the public. Check how this applies to vending machines.

## 4\. Before publishing (checklist)

- [ ] Accountant/lawyer review of all legal docs (EN \+ PT).  
- [ ] Fill in placeholders: \[CAPITAL SOCIAL\], \[MATRÍCULA CRC\], \[HOSTING PROVIDER\], payment/refund details, commercial terms (see the list in each doc).  
- [ ] Remove all "DRAFT" lines, internal notes and developer notes.  
- [ ] Set the GA4 data retention to match the Privacy Policy (2 or 14 months).  
- [ ] Sign/accept data processing agreements with HubSpot, Google (GA4), Usercentrics and the host. These are usually accepted in each tool's account settings.  
- [ ] Register on Livro de Reclamações, then turn on the footer link and logo.  
- [ ] Run the Cookiebot scan and check the banner blocks GA4/HubSpot before consent.
