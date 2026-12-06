import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;

const text = (label) => ({ type: "Text", config: { label, placeholder: "" } });
const number = (label) => ({ type: "Number", config: { label, placeholder: "" } });
const date = (label) => ({ type: "Date", config: { label, placeholder: "" } });
const bool = (label) => ({
  type: "Boolean",
  config: { label, default_value: false, placeholder_true: "Yes", placeholder_false: "No" },
});
const image = (label) => ({ type: "Image", config: { label, constraint: {}, thumbnails: [] } });
const link = (label) => ({
  type: "Link",
  config: { label, placeholder: "", select: null, allowTargetBlank: true, allowText: false, repeat: false },
});
const docLink = (label, types) => ({
  type: "Link",
  config: { label, select: "document", customtypes: types, repeat: false },
});
const select = (label, options, fallback) => ({
  type: "Select",
  config: { label, options, default_value: fallback ?? options[0] },
});
const rich = (label, single, labels = []) => ({
  type: "StructuredText",
  config: {
    label,
    placeholder: "",
    allowTargetBlank: true,
    ...(single ? { single } : { multi: "paragraph,heading2,heading3,strong,em,hyperlink,list-item,o-list-item" }),
    ...(labels.length ? { labels } : {}),
  },
});
const group = (label, fields) => ({ type: "Group", config: { label, fields } });

function variation(id, name, description, primary) {
  return {
    id,
    name,
    docURL: "https://loftymunchies.com",
    version: "initial",
    description,
    primary,
    items: {},
  };
}

function slice(id, name, description, variations) {
  return { id, type: "SharedSlice", name, description, variations };
}

const cta = {
  primary_label: text("Primary CTA label"),
  primary_link: link("Primary CTA link"),
  secondary_label: text("Secondary CTA label"),
  secondary_link: link("Secondary CTA link"),
};

const slices = [
  slice("hero", "Hero", "Page opener with headline and CTAs", [
    variation("homeVisual", "homeVisual", "Gradient orb and machine", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body", "paragraph"),
      ...cta,
      image: image("Image"),
      badges: group("Floating badges", { title: text("Title"), text: text("Text"), is_example: bool("Example") }),
      checks: group("Check items", { text: text("Text") }),
    }),
    variation("imageRight", "imageRight", "Text with a photo on the right", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body", "paragraph"),
      ...cta,
      image: image("Image"),
      checks: group("Check items", { text: text("Text") }),
    }),
    variation("simple", "simple", "Inner page opener, no image", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body", "paragraph"),
      ...cta,
    }),
  ]),
  slice("proof_strip", "ProofStrip", "Client logos and key figures", [
    variation("logosAndStats", "logosAndStats", "Logos and stats", {
      label: text("Label"),
      logos: group("Client logos", { logo: image("Logo"), name: text("Name"), link: link("Link"), height: number("Height") }),
      stats: group("Stats", { value: text("Value"), label: text("Label"), is_example: bool("Example") }),
      example_label: text("Example label"),
    }),
    variation("logosOnly", "logosOnly", "Logos only", {
      label: text("Label"),
      logos: group("Client logos", { logo: image("Logo"), name: text("Name"), link: link("Link"), height: number("Height") }),
    }),
    variation("statsOnly", "statsOnly", "Stats only", {
      stats: group("Stats", { value: text("Value"), label: text("Label"), is_example: bool("Example") }),
      example_label: text("Example label"),
    }),
  ]),
  slice("claim_marquee", "ClaimMarquee", "Scrolling strip of brand claims", [
    variation("default", "default", "On paper", { items: group("Items", { text: text("Text") }) }),
    variation("onColour", "onColour", "On colour", { items: group("Items", { text: text("Text") }) }),
  ]),
  slice("offer_panels", "OfferPanels", "Snack boxes and vending side by side", [
    variation("twoUp", "twoUp", "Two offers", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      panels: group("Panels", {
        tag: text("Tag"),
        image: image("Image"),
        image_style: select("Image style", ["photo", "cutout"], "photo"),
        title: text("Title"),
        body: rich("Body", "paragraph"),
        bullets: rich("Bullets"),
        primary_label: text("Primary CTA label"),
        primary_link: link("Primary CTA link"),
        secondary_label: text("Secondary link label"),
        secondary_link: link("Secondary link"),
      }),
    }),
    variation("single", "single", "One feature row", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      panels: group("Panels", {
        tag: text("Tag"),
        image: image("Image"),
        image_style: select("Image style", ["photo", "cutout"], "photo"),
        title: text("Title"),
        body: rich("Body", "paragraph"),
        bullets: rich("Bullets"),
        primary_label: text("Primary CTA label"),
        primary_link: link("Primary CTA link"),
        secondary_label: text("Secondary link label"),
        secondary_link: link("Secondary link"),
      }),
    }),
  ]),
  slice("brand_wall", "BrandWall", "Maker brand logos", [
    variation("marquee", "marquee", "Two scrolling rows", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      row_one: group("First row", { brand: docLink("Brand", ["brand"]) }),
      row_two: group("Second row", { brand: docLink("Brand", ["brand"]) }),
      footer_note: text("Footer note"),
      cta_label: text("CTA label"),
      cta_link: link("CTA link"),
    }),
    variation("grid", "grid", "Filterable grid", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      brands: group("Brands", { brand: docLink("Brand", ["brand"]) }),
      footer_note: text("Footer note"),
      cta_label: text("CTA label"),
      cta_link: link("CTA link"),
    }),
  ]),
  slice("claim_grid", "ClaimGrid", "Value propositions", [
    variation("four", "four", "Four items", {
      items: group("Items", {
        color: select("Colour", ["orange", "green", "yellow", "purple"], "orange"),
        title: text("Title"),
        text: text("Text"),
      }),
    }),
    variation("three", "three", "Three items", {
      items: group("Items", {
        color: select("Colour", ["orange", "green", "yellow", "purple"], "orange"),
        title: text("Title"),
        text: text("Text"),
      }),
    }),
  ]),
  slice("how_it_works", "HowItWorks", "Numbered steps", [
    variation("horizontal", "horizontal", "Horizontal steps", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      steps: group("Steps", { number: text("Number"), title: text("Title"), text: text("Text") }),
    }),
    variation("vertical", "vertical", "Vertical steps", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      steps: group("Steps", { number: text("Number"), title: text("Title"), text: text("Text") }),
    }),
  ]),
  slice("plan_features", "PlanFeatures", "Monthly service and maintenance plan. No price field.", [
    variation("default", "default", "Default", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      features: group("Features", { title: text("Title"), text: text("Text") }),
      note: text("Note"),
      cta_label: text("CTA label"),
      cta_link: link("CTA link"),
    }),
  ]),
  slice("testimonial", "Testimonial", "Optional quote. Hidden when empty.", [
    variation("single", "single", "One quote", {
      quote: text("Quote"),
      name: text("Name"),
      role: text("Role"),
      company: text("Company"),
      is_example: bool("Example"),
      example_label: text("Example label"),
    }),
    variation("carousel", "carousel", "Relationship to testimonial documents", {
      items: group("Testimonials", { testimonial: docLink("Testimonial", ["testimonial"]) }),
      example_label: text("Example label"),
    }),
  ]),
  slice("machine_map", "MachineMap", "Where Lofty machines are", [
    variation("listAndMap", "listAndMap", "List and map", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      locations: group("Locations", { location: docLink("Location", ["location"]) }),
      map_credit: text("Map credit"),
    }),
    variation("mapOnly", "mapOnly", "Map only", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      locations: group("Locations", { location: docLink("Location", ["location"]) }),
      map_credit: text("Map credit"),
    }),
  ]),
  slice("founder_story", "FounderStory", "Founders photo and story", [
    variation("imageLeft", "imageLeft", "Image on the left", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body"),
      image: image("Image"),
      signature: text("Signature"),
      cta_label: text("CTA label"),
      cta_link: link("CTA link"),
    }),
    variation("imageRight", "imageRight", "Image on the right", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body"),
      image: image("Image"),
      signature: text("Signature"),
      cta_label: text("CTA label"),
      cta_link: link("CTA link"),
    }),
  ]),
  slice("team_grid", "TeamGrid", "People", [
    variation("default", "default", "Default", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      members: group("Members", { photo: image("Photo"), name: text("Name"), role: text("Role") }),
    }),
  ]),
  slice("faq", "FAQ", "Accordion, with an optional contact card", [
    variation("withContactCard", "withContactCard", "Questions plus a contact card", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      items: group("Questions", { item: docLink("FAQ item", ["faq_item"]) }),
      card_title: text("Card title"),
      card_text: text("Card text"),
    }),
    variation("plain", "plain", "Questions only", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro", "paragraph"),
      items: group("Questions", { item: docLink("FAQ item", ["faq_item"]) }),
    }),
  ]),
  slice("cta_banner", "CTABanner", "Closing call to action", [
    variation("twoButtons", "twoButtons", "Two buttons", {
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body", "paragraph"),
      cta1_label: text("CTA 1 label"),
      cta1_link: link("CTA 1 link"),
      cta2_label: text("CTA 2 label"),
      cta2_link: link("CTA 2 link"),
    }),
    variation("withHubSpotForm", "withHubSpotForm", "Banner with a HubSpot form", {
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body", "paragraph"),
      form_selector: select("Form", ["snackbox", "vending", "contact"], "contact"),
      portal_id: text("HubSpot portal ID"),
      form_id: text("HubSpot form ID"),
      region: text("HubSpot region"),
      consent_note: text("Consent note"),
    }),
  ]),
  slice("hubspot_form", "HubSpotForm", "Embedded HubSpot form", [
    variation("inline", "inline", "Form under the intro", {
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro"),
      form_selector: select("Form", ["snackbox", "vending", "contact"], "contact"),
      portal_id: text("HubSpot portal ID"),
      form_id: text("HubSpot form ID"),
      region: text("HubSpot region"),
      consent_note: text("Consent note"),
      fallback_text: text("Fallback text"),
    }),
    variation("split", "split", "Text on the left, form on the right", {
      title: rich("Title", "heading1", ["highlight"]),
      intro: rich("Intro"),
      form_selector: select("Form", ["snackbox", "vending", "contact"], "snackbox"),
      portal_id: text("HubSpot portal ID"),
      form_id: text("HubSpot form ID"),
      region: text("HubSpot region"),
      consent_note: text("Consent note"),
      fallback_text: text("Fallback text"),
    }),
  ]),
  slice("image_text", "ImageText", "General content block", [
    variation("imageLeft", "imageLeft", "Image on the left", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body"),
      image: image("Image"),
      cta_label: text("CTA label"),
      cta_link: link("CTA link"),
    }),
    variation("imageRight", "imageRight", "Image on the right", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      body: rich("Body"),
      image: image("Image"),
      cta_label: text("CTA label"),
      cta_link: link("CTA link"),
    }),
  ]),
  slice("gallery", "Gallery", "Photos of machines, boxes and spaces", [
    variation("grid", "grid", "Grid", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      images: group("Images", { image: image("Image"), caption: text("Caption") }),
    }),
    variation("carousel", "carousel", "Carousel", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      images: group("Images", { image: image("Image"), caption: text("Caption") }),
    }),
    variation("bestsellers", "bestsellers", "Bestsellers: coloured product tiles with a sticker", {
      eyebrow: text("Eyebrow"),
      title: rich("Title", "heading1", ["highlight"]),
      tiles: group("Tiles", {
        image: image("Product image (transparent PNG cut-out)"),
        background: select("Tile colour", ["Purple", "Orange", "Yellow", "Green", "Peach", "Cream"], "Purple"),
        sticker: text("Sticker text (keep it short and true)"),
        brand: text("Brand name"),
        description: text("One-line description"),
        link: link("Link (optional)"),
      }),
      cta_label: text("Button label"),
      cta_link: link("Button link"),
    }),
  ]),
  slice("legal_text", "LegalText", "Long legal copy", [
    variation("default", "default", "Default", {
      title: text("Title"),
      updated: date("Last updated"),
      show_toc: bool("Show table of contents"),
      body: rich("Body"),
    }),
  ]),
  slice("cookie_declaration", "CookieDeclaration", "Cookiebot declaration script", [
    variation("default", "default", "Default", { intro: rich("Intro") }),
  ]),
];

const seo = {
  meta_title: text("Meta title"),
  meta_description: text("Meta description"),
  og_image: image("OG image"),
  noindex: bool("No index"),
};

const marketingChoices = Object.fromEntries(
  [
    "hero",
    "proof_strip",
    "claim_marquee",
    "offer_panels",
    "brand_wall",
    "claim_grid",
    "how_it_works",
    "plan_features",
    "testimonial",
    "machine_map",
    "founder_story",
    "team_grid",
    "faq",
    "cta_banner",
    "hubspot_form",
    "image_text",
    "gallery",
  ].map((id) => [id, { type: "SharedSlice" }]),
);

const legalChoices = {
  legal_text: { type: "SharedSlice" },
  cookie_declaration: { type: "SharedSlice" },
};

function customType(id, label, repeatable, main) {
  return { format: "custom", id, label, repeatable, status: true, json: { Main: main, SEO: id === "brand" || id === "location" || id === "faq_item" || id === "testimonial" || id === "settings" || id === "navigation" || id === "footer" ? undefined : seo } };
}

function clean(type) {
  if (!type.json.SEO) delete type.json.SEO;
  return type;
}

const uid = { type: "UID", config: { label: "UID", placeholder: "" } };
const slicesField = (choices) => ({ type: "Slices", fieldset: "Slice Zone", config: { choices } });

const types = [
  clean({
    ...customType("homepage", "Homepage", false, { slices: slicesField(marketingChoices) }),
  }),
  customType("page", "Page", true, { uid, slices: slicesField(marketingChoices) }),
  customType("legal_page", "Legal page", true, { uid, slices: slicesField(legalChoices) }),
  clean(customType("brand", "Brand", true, {
    uid,
    name: text("Name"),
    logo: image("Logo"),
    logo_on_dark: bool("Logo on dark"),
    monochrome: bool("Monochrome mask"),
    category: select("Category", ["savoury", "sweet", "functional", "drinks"], "savoury"),
    origin_town: text("Origin town"),
    short_description: rich("Short description", "paragraph"),
    website: link("Website"),
    instagram: link("Instagram"),
    permission_confirmed: bool("Permission confirmed"),
    featured: bool("Featured"),
  })),
  clean(customType("location", "Location", true, {
    uid,
    name: text("Name"),
    area: text("Area"),
    space_type: text("Type"),
    status: text("Status"),
    geopoint: { type: "GeoPoint", config: { label: "Coordinates" } },
    map_label: text("Map label"),
    label_x: number("Label X percent"),
    label_y: number("Label Y percent"),
    label_align: select("Label align", ["left", "right"], "right"),
    leader_x2: number("Leader end X"),
    leader_y2: number("Leader end Y"),
    order: number("Order"),
  })),
  clean(customType("testimonial", "Testimonial", true, {
    uid,
    quote: text("Quote"),
    name: text("Name"),
    role: text("Role"),
    company: text("Company"),
    avatar: image("Avatar"),
    is_example: bool("Example"),
  })),
  clean(customType("faq_item", "FAQ item", true, {
    uid,
    question: text("Question"),
    answer: rich("Answer", "paragraph"),
    category: select("Category", ["boxes", "vending", "general"], "general"),
    order: number("Order"),
  })),
  clean(customType("settings", "Settings", false, {
    cookiebot_cbid: text("Cookiebot CBID"),
    hubspot_portal_id: text("HubSpot portal ID"),
    hubspot_region: text("HubSpot region"),
    hubspot_form_snackbox: text("Snack box form ID"),
    hubspot_form_vending: text("Vending form ID"),
    hubspot_form_contact: text("Contact form ID"),
    whatsapp_number: text("WhatsApp number"),
    whatsapp_message: text("WhatsApp prefilled message"),
    email: text("Email"),
    instagram: link("Instagram"),
    linkedin: link("LinkedIn"),
    default_meta_title: text("Default meta title"),
    default_meta_description: text("Default meta description"),
    default_og_image: image("Default OG image"),
  })),
  clean(customType("navigation", "Navigation", false, {
    links: group("Links", { label: text("Label"), link: link("Link") }),
    quote_label: text("Quote button label"),
    snack_label: text("Snack boxes choice"),
    snack_link: link("Snack boxes link"),
    vending_label: text("Vending choice"),
    vending_link: link("Vending link"),
  })),
  clean(customType("footer", "Footer", false, {
    copyright: text("Copyright"),
    entity: text("Entity"),
    address: text("Address"),
    nif: text("NIF"),
    links: group("Legal links", { label: text("Label"), link: link("Link") }),
    complaints_label: text("Complaints book label"),
    complaints_link: link("Complaints book link"),
    cookie_settings_label: text("Cookie settings label"),
    email: text("Email"),
    instagram: link("Instagram"),
    linkedin: link("LinkedIn"),
  })),
];

for (const model of slices) {
  const dir = join(root, "slices", model.name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "model.json"), JSON.stringify(model, null, 2) + "\n");
}
for (const model of types) {
  const dir = join(root, "customtypes", model.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.json"), JSON.stringify(model, null, 2) + "\n");
}
console.log(`wrote ${slices.length} slices and ${types.length} custom types`);
