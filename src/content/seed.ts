import type { PrismicDocument, RichTextField } from "@prismicio/client";
import legalJson from "./legal-richtext.json";
import { bulletList, heading, image, paragraphs, webLink } from "@/lib/fields";
import { documentUrl, otherLocale, PATHS, type Locale, type PageId } from "@/lib/routes";

type LegalKey = "privacy" | "cookies" | "terms" | "dispute";
type LegalDoc = { title: string; body: RichTextField; after: RichTextField | null; notice?: RichTextField | null };
const legal = legalJson as Record<Locale, Record<LegalKey, LegalDoc>>;

type Doc = PrismicDocument & { url?: string | null };

const PUBLISHED = "2026-12-02T00:00:00+0000";

function envelope(locale: Locale, type: string, uid: string | null, data: Record<string, unknown>): Doc {
  const id = `seed_${type}_${uid ?? "single"}_${locale}`;
  const other = otherLocale(locale);
  return {
    id,
    uid,
    type,
    href: `https://292cbe87.cdn.prismic.io/api/v2/documents/search?ref=seed&q=seed-${id}`,
    tags: [],
    first_publication_date: PUBLISHED,
    last_publication_date: PUBLISHED,
    slugs: uid ? [uid] : [],
    linked_documents: [],
    lang: locale,
    alternate_languages: [{ id: `seed_${type}_${uid ?? "single"}_${other}`, uid, type, lang: other }],
    data,
    url: documentUrl(type, uid, locale),
  } as Doc;
}

function rel(doc: Doc) {
  return {
    link_type: "Document" as const,
    id: doc.id,
    type: doc.type,
    tags: [] as string[],
    lang: doc.lang,
    uid: doc.uid,
    url: doc.url ?? null,
    slug: doc.uid,
    isBroken: false,
    data: doc.data,
  };
}

function sl(id: string, slice_type: string, variation: string, primary: Record<string, unknown>) {
  return { id, slice_type, slice_label: null, variation, primary, items: [] as unknown[] };
}

const t = (locale: Locale, en: string, pt: string) => (locale === "en-gb" ? en : pt);

type BrandSpec = {
  uid: string;
  name: string;
  file: string;
  w: number;
  h: number;
  mono: boolean;
  dark: boolean;
  category: "savoury" | "sweet" | "functional" | "drinks";
  en: string;
  pt: string;
};

const BRANDS: BrandSpec[] = [
  { uid: "aquela-kombucha", name: "Aquela Kombucha", file: "/brands/aquela-kombucha.png", w: 1281, h: 346, mono: true, dark: false, category: "drinks", en: "Kombucha brewed by a Portuguese maker.", pt: "Kombucha de um produtor português." },
  { uid: "why-not", name: "Why Not", file: "/brands/why-not.png", w: 553, h: 346, mono: true, dark: false, category: "drinks", en: "Sparkling drinks with a short ingredient list.", pt: "Bebidas com gás e uma lista curta de ingredientes." },
  { uid: "better-with", name: "Better With", file: "/brands/better-with.png", w: 1557, h: 346, mono: true, dark: false, category: "functional", en: "Plant-based snacks we stock for offices.", pt: "Snacks de base vegetal que levamos aos escritórios." },
  { uid: "tarwi", name: "Tarwi", file: "/brands/tarwi.png", w: 1221, h: 346, mono: true, dark: false, category: "savoury", en: "Lupin snacks from a Portuguese maker.", pt: "Snacks de tremoço de um produtor português." },
  { uid: "im-nat", name: "I'm Nat", file: "/brands/im-nat.png", w: 1453, h: 346, mono: true, dark: false, category: "functional", en: "Bars and bites for a working day.", pt: "Barras e snacks para um dia de trabalho." },
  { uid: "pepita", name: "Pepita", file: "/brands/pepita.png", w: 1473, h: 346, mono: true, dark: false, category: "savoury", en: "Seed snacks from Portugal.", pt: "Snacks de sementes feitos em Portugal." },
  { uid: "biobarra", name: "BioBarra", file: "/brands/biobarra.png", w: 1972, h: 346, mono: true, dark: false, category: "sweet", en: "Organic bars we rotate through the mix.", pt: "Barras biológicas que entram na rotação." },
  { uid: "oh-my-snacks", name: "Oh!MySnacks", file: "/brands/oh-my-snacks.png", w: 1870, h: 346, mono: true, dark: false, category: "savoury", en: "Savoury snacks from an independent maker.", pt: "Snacks salgados de um produtor independente." },
  { uid: "paparico", name: "Paparico", file: "/brands/paparico.png", w: 1192, h: 346, mono: true, dark: false, category: "savoury", en: "A Portuguese savoury snack we keep on the shelf.", pt: "Um snack salgado português que mantemos na prateleira." },
  { uid: "bettery", name: "Bettery", file: "/brands/bettery.png", w: 1417, h: 346, mono: true, dark: false, category: "functional", en: "Functional bars made in Portugal.", pt: "Barras funcionais feitas em Portugal." },
  { uid: "gutsy-captain", name: "Gutsy Captain", file: "/brands/gutsy-captain.png", w: 1074, h: 346, mono: true, dark: false, category: "drinks", en: "Fermented drinks for the fridge or the machine.", pt: "Bebidas fermentadas para o frigorífico ou para a máquina." },
  { uid: "urban-foods", name: "Urban Foods", file: "/brands/urban-foods.png", w: 631, h: 346, mono: true, dark: false, category: "savoury", en: "Savoury snacks from a Portuguese maker.", pt: "Snacks salgados de um produtor português." },
  { uid: "sunlover", name: "Sunlover", file: "/brands/sunlover.png", w: 1505, h: 346, mono: true, dark: false, category: "drinks", en: "Sparkling botanical drinks.", pt: "Bebidas com gás de base botânica." },
  { uid: "truppi", name: "Truppi", file: "/brands/truppi.png", w: 612, h: 346, mono: true, dark: false, category: "sweet", en: "Chocolate snacks from Portugal.", pt: "Snacks de chocolate feitos em Portugal." },
  { uid: "fruut", name: "Fruut", file: "/brands/fruut.png", w: 1366, h: 346, mono: true, dark: false, category: "sweet", en: "Fruit snacks we add to the sweet side of a box.", pt: "Snacks de fruta que entram no lado doce da caixa." },
  { uid: "nau-do-cacau", name: "Nau do Cacau", file: "/brands/nau-do-cacau.png", w: 622, h: 346, mono: true, dark: false, category: "sweet", en: "Portuguese chocolate, made for a proper break.", pt: "Chocolate português, para uma pausa a sério." },
  { uid: "spalls", name: "Spall's", file: "/brands/spalls.png", w: 517, h: 346, mono: true, dark: false, category: "savoury", en: "Chickpea snacks from a Portuguese maker.", pt: "Snacks de grão de um produtor português." },
  { uid: "gluoff", name: "GluOff", file: "/brands/gluoff.png", w: 870, h: 346, mono: true, dark: false, category: "functional", en: "Lower-sugar snacks for the functional shelf.", pt: "Snacks com menos açúcar para a prateleira funcional." },
  { uid: "klaaark", name: "Klaaark", file: "/brands/klaaark.png", w: 1235, h: 271, mono: true, dark: false, category: "drinks", en: "Organic ginger beer made in Portugal, with real ginger.", pt: "Ginger beer biológica feita em Portugal, com gengibre a sério." },
  { uid: "pace", name: "Pace", file: "/brands/pace.png", w: 1021, h: 358, mono: true, dark: false, category: "drinks", en: "Alcohol-free craft beer with added electrolytes, from a Portuguese brand.", pt: "Cerveja artesanal sem álcool com eletrólitos, de uma marca portuguesa." },
  { uid: "frutacool", name: "Frutacool", file: "/brands/frutacool.png", w: 1799, h: 394, mono: true, dark: false, category: "sweet", en: "Fruit snacks with no added sugar, made in Oeiras.", pt: "Snacks de fruta sem açúcar adicionado, feitos em Oeiras." },
  { uid: "hey-kay", name: "Hey Kay", file: "/brands/hey-kay.png", w: 1472, h: 398, mono: true, dark: false, category: "drinks", en: "Organic functional sodas made in Portugal.", pt: "Refrigerantes biológicos e funcionais feitos em Portugal." },
  { uid: "perfect-peaks", name: "Perfect Peaks", file: "/brands/perfect-peaks.png", w: 1247, h: 346, mono: true, dark: false, category: "drinks", en: "Sparkling hop water from Cascais, with no sugar and no alcohol.", pt: "Água com gás e lúpulo, de Cascais, sem açúcar nem álcool." },
  { uid: "corial", name: "Corial", file: "/brands/corial.png", w: 2268, h: 581, mono: true, dark: false, category: "functional", en: "Protein crackers and creatine bars made in Portugal.", pt: "Crackers proteicas e barras de creatina feitas em Portugal." },
  { uid: "incribel", name: "IncríBel", file: "/brands/incribel.png", w: 2229, h: 676, mono: true, dark: false, category: "functional", en: "Oat-based snack bars from a Portuguese maker.", pt: "Barras de aveia de um produtor português." },
  { uid: "vitalshot", name: "VitalShot", file: "/brands/vitalshot.png", w: 1191, h: 198, mono: true, dark: false, category: "drinks", en: "Ginger shots made in Lisbon.", pt: "Shots de gengibre feitos em Lisboa." },
];

const ROW_ONE = ["aquela-kombucha", "truppi", "perfect-peaks", "why-not", "better-with", "fruut", "tarwi", "klaaark", "im-nat", "incribel", "nau-do-cacau", "vitalshot", "pepita", "frutacool"];
const ROW_TWO = ["biobarra", "pace", "spalls", "oh-my-snacks", "paparico", "hey-kay", "gluoff", "bettery", "corial", "gutsy-captain", "urban-foods", "sunlover"];

type LocSpec = {
  uid: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  label: string;
  labelX: number;
  labelY: number;
  align: "left" | "right";
  x2: number;
  y2: number;
  order: number;
};

const LOCS: LocSpec[] = [
  { uid: "idea-sao-sebastiao", name: "IDEA Spaces", area: "São Sebastião", lat: 38.73317, lng: -9.15273, label: "IDEA Spaces São Sebastião", labelX: 46, labelY: 38, align: "left", x2: 460, y2: 304, order: 1 },
  { uid: "idea-palacio", name: "IDEA Spaces", area: "Palácio", lat: 38.72853, lng: -9.14723, label: "IDEA Spaces Palácio", labelX: 53, labelY: 62, align: "right", x2: 530, y2: 496, order: 2 },
  { uid: "dehouse-picoas", name: "DeHouse", area: "Picoas", lat: 38.73071, lng: -9.14821, label: "DeHouse Picoas", labelX: 53, labelY: 46, align: "right", x2: 530, y2: 368, order: 4 },
  { uid: "venturex-liberdade", name: "Venture X", area: "Avenida da Liberdade", lat: 38.72248, lng: -9.1469, label: "Venture X Liberdade", labelX: 53, labelY: 70, align: "right", x2: 530, y2: 560, order: 5 },
  { uid: "impact-hub-penha-de-franca", name: "Impact Hub", area: "Penha de França", lat: 38.73076, lng: -9.12991, label: "Impact Hub Penha de França", labelX: 53, labelY: 54, align: "right", x2: 530, y2: 432, order: 6 },
  { uid: "lacs-santos", name: "LACS", area: "Santos", lat: 38.70436, lng: -9.16109, label: "LACS Santos", labelX: 32, labelY: 81, align: "right", x2: 320, y2: 648, order: 7 },
  { uid: "lacs-conde", name: "LACS", area: "Conde d'Óbidos", lat: 38.70311, lng: -9.16196, label: "LACS Conde d'Óbidos", labelX: 32, labelY: 91, align: "right", x2: 320, y2: 728, order: 8 },
  // LACS Cascais (Estrada da Malveira da Serra 920) is west of the basemap; it renders as a west-edge indicator.
  { uid: "lacs-cascais", name: "LACS", area: "Cascais", lat: 38.7245, lng: -9.44102, label: "LACS Cascais", labelX: 0, labelY: 0, align: "right", x2: 0, y2: 0, order: 9 },
];

const LAUNCHING_JAN_2027 = new Set(["lacs-cascais", "impact-hub-penha-de-franca"]);

function clientLogos() {
  const none = { link_type: "Any" as const };
  return [
    { logo: image("/logos/idea.webp", "IDEA Spaces", 800, 424), name: "IDEA Spaces", link: none, height: 38 },
    { logo: image("/logos/lacs.webp", "LACS", 445, 409), name: "LACS", link: none, height: 52 },
    { logo: image("/logos/dehouse.webp", "DeHouse", 900, 115), name: "DeHouse", link: none, height: 16 },
    { logo: image("/logos/venturex.svg", "Venture X", 240, 36), name: "Venture X", link: none, height: 30 },
  ];
}

function build(locale: Locale): Doc[] {
  const p = PATHS[locale];
  const docs: Doc[] = [];

  const brands = BRANDS.map((b) => {
    const doc = envelope(locale, "brand", b.uid, {
      name: b.name,
      logo: image(b.file, b.name, b.w, b.h),
      logo_on_dark: b.dark,
      monochrome: b.mono,
      category: b.category,
      origin_town: "",
      short_description: paragraphs([t(locale, b.en, b.pt)]),
      website: { link_type: "Any" },
      instagram: { link_type: "Any" },
      permission_confirmed: true,
      featured: true,
    });
    docs.push(doc);
    return doc;
  });
  const brandBy = Object.fromEntries(brands.map((d) => [d.uid, d]));

  const locations = LOCS.map((l) => {
    const doc = envelope(locale, "location", l.uid, {
      name: l.name,
      area: l.area,
      space_type: "coworking",
      status: LAUNCHING_JAN_2027.has(l.uid) ? t(locale, "Launching January 2027", "A abrir em janeiro de 2027") : "live",
      geopoint: { latitude: l.lat, longitude: l.lng },
      map_label: l.label,
      label_x: l.labelX,
      label_y: l.labelY,
      label_align: l.align,
      leader_x2: l.x2,
      leader_y2: l.y2,
      order: l.order,
    });
    docs.push(doc);
    return doc;
  });

  const faqRows: [string, string, number, [string, string], [string, string]][] = [
    ["cost", "vending", 1, ["What does a vending machine cost?", "Quanto custa uma máquina de vending?"], ["There is no installation fee. Hosts join a simple monthly service & maintenance plan that covers stocking, servicing, cleaning and remote monitoring. Every space is different, so we send you a tailored quote.", "Não há custos de instalação. Os espaços aderem a um plano mensal simples de serviço e manutenção, que inclui reposição, assistência, limpeza e monitorização à distância. Cada espaço é diferente, por isso enviamos sempre um orçamento à medida."]],
    ["fit", "vending", 2, ["Is my space a good fit for a machine?", "O meu espaço é indicado para uma máquina?"], ["Machines work best where around 100+ people pass every day: coworkings, offices, hubs and campuses. Smaller team? A weekly snack box is usually the better fit.", "As máquinas funcionam melhor onde passam cerca de 100 ou mais pessoas por dia: coworkings, escritórios, hubs e campus. A equipa é mais pequena? Uma caixa semanal costuma ser a melhor opção."]],
    ["payments", "vending", 3, ["How do people pay?", "Como se paga?"], ["Card payments only. The machines do not take cash. Stock is tracked remotely, so we know when a machine needs a visit.", "Apenas com cartão. As máquinas não aceitam dinheiro. O stock é acompanhado à distância, por isso sabemos quando uma máquina precisa de uma visita."]],
    ["restock", "vending", 4, ["How often do you restock machines?", "Com que frequência repõem as máquinas?"], ["We restock every machine at least once a week and track stock levels remotely, so it never sits empty.", "Repomos cada máquina pelo menos uma vez por semana e acompanhamos o stock à distância, para que nunca fique vazia."]],
    ["power", "vending", 5, ["What does the space need to provide?", "O que é que o espaço tem de garantir?"], ["A safe spot, a normal power socket, and access for our weekly restock. There is no installation fee. The machine remains Lofty’s.", "Um sítio seguro, uma tomada normal e acesso para a reposição semanal. Não há custos de instalação. A máquina continua a ser da Lofty."]],
    ["delivery", "boxes", 6, ["How do snack box deliveries work?", "Como funcionam as entregas das caixas?"], ["We deliver on Mondays in colourful foldable crates, weekly or every two weeks for smaller teams. The selection changes every one to two weeks, and you can pause deliveries over the holidays.", "Entregamos às segundas-feiras, em caixas dobráveis cheias de cor, todas as semanas ou de duas em duas semanas para equipas mais pequenas. A seleção muda a cada uma ou duas semanas e pode pausar as entregas nas férias."]],
    ["inside", "boxes", 7, ["What goes into a snack box?", "O que vem numa caixa?"], ["A mix of savoury, sweet and functional snacks from Portuguese makers, with local healthy sodas and kombucha if you like. We size it to your team and office days, and can add freshly roasted beans from a Lisbon roastery. Every box comes as a tailored quote.", "Uma mistura de snacks salgados, doces e funcionais de produtores portugueses, com refrigerantes saudáveis e kombucha locais, se quiser. Ajustamos a caixa à sua equipa e aos dias de escritório, e podemos juntar café em grão acabado de torrar numa torrefação de Lisboa. Cada caixa tem um orçamento à medida."]],
    ["diet", "general", 8, ["Do you cater for dietary needs?", "Têm opções para restrições alimentares?"], ["Yes. Tell us about vegan, gluten-free or nut-free needs and we build the mix around them.", "Sim. Diga-nos se precisa de opções veganas, sem glúten ou sem frutos secos, e montamos a seleção a pensar nisso."]],
    ["area", "general", 9, ["Which areas do you cover?", "Que zonas cobrem?"], ["Lisbon and the surrounding area, for both snack boxes and machines. If you are further out, message us on WhatsApp and we will say if we can reach you.", "Lisboa e a área em redor, tanto para caixas como para máquinas. Se estiver mais longe, escreva-nos no WhatsApp e dizemos se conseguimos chegar aí."]],
    ["fresh", "general", 10, ["Do you do lunches or fresh food?", "Fazem almoços ou comida fresca?"], ["No. Lofty is a dry-snack company: curated boxes and vending machines. We do not supply fresh food or lunches.", "Não. A Lofty é uma empresa de snacks secos: caixas selecionadas e máquinas de vending. Não fornecemos comida fresca nem almoços."]],
  ];
  const faqs = faqRows.map(([uid, category, order, q, a]) => {
    const question = q as [string, string];
    const answer = a as [string, string];
    const doc = envelope(locale, "faq_item", uid as string, {
      question: t(locale, question[0], question[1]),
      answer: paragraphs([t(locale, answer[0], answer[1])]),
      category,
      order,
    });
    docs.push(doc);
    return doc;
  });
  const faq = (uid: string) => faqs.find((d) => d.uid === uid)!;

  const settings = envelope(locale, "settings", null, {
    cookiebot_cbid: "2e2300ea-576b-4ef2-9657-365da9af5222",
    hubspot_portal_id: "",
    hubspot_region: "eu1",
    hubspot_form_snackbox: "",
    hubspot_form_vending: "",
    hubspot_form_contact: "",
    whatsapp_number: "351936428283",
    whatsapp_message: t(locale, "Hello Lofty, I would like to know more about healthy snacks for my workplace.", "Olá Lofty, gostava de saber mais sobre snacks saudáveis para o meu local de trabalho."),
    email: "hello@loftymunchies.com",
    instagram: webLink("https://www.instagram.com/lofty.munchies/"),
    linkedin: { link_type: "Any" },
    default_meta_title: t(locale, "Lofty — Feel-good snacks, made in Portugal", "Lofty — Snacks que sabem bem, feitos em Portugal"),
    default_meta_description: t(locale, "Healthy Portuguese snacks for Lisbon workplaces. Weekly snack boxes and card-only vending machines, on a tailored quote.", "Snacks saudáveis portugueses para locais de trabalho em Lisboa. Caixas semanais e máquinas de vending só com cartão, com orçamento à medida."),
    default_og_image: image("/images/snackpile.webp", "Lofty snacks", 1600, 1200),
  });
  docs.push(settings);

  docs.push(envelope(locale, "navigation", null, {
    links: [
      { label: t(locale, "Snack Boxes", "Caixas de snacks"), link: webLink(p["snack-boxes"]) },
      { label: t(locale, "Vending", "Máquinas"), link: webLink(p.vending) },
      { label: t(locale, "Brands", "Marcas"), link: webLink(p.brands) },
      { label: t(locale, "About", "Sobre nós"), link: webLink(p.about) },
      { label: t(locale, "FAQ", "FAQ"), link: webLink(p.faq) },
    ],
    quote_label: t(locale, "Get a quote", "Pedir orçamento"),
    snack_label: t(locale, "Snack Boxes", "Caixas de snacks"),
    snack_link: webLink(`${p["snack-boxes"]}#quote`),
    vending_label: t(locale, "Vending", "Máquinas"),
    vending_link: webLink(`${p.vending}#quote`),
  }));

  docs.push(envelope(locale, "footer", null, {
    copyright: "© 2026 Lofty",
    entity: "MANDALA CROCANTE - UNIPESSOAL LDA",
    nif: "NIF 518900029",
    address: "Rua Guarda-Mor, 39, 2.º andar, 1200-681 Lisboa",
    links: [
      { label: t(locale, "Privacy policy", "Política de privacidade"), link: webLink(p.privacy) },
      { label: t(locale, "Cookie policy", "Política de cookies"), link: webLink(p.cookies) },
      { label: t(locale, "Terms and conditions", "Termos e condições"), link: webLink(p.terms) },
      { label: t(locale, "Arbitration centre", "Centro de arbitragem"), link: webLink("https://www.centroarbitragemlisboa.pt") },
      { label: t(locale, "Complaints book", "Livro de reclamações"), link: webLink("https://www.livroreclamacoes.pt") },
    ],
    complaints_label: "",
    complaints_link: { link_type: "Any" },
    notice: legal[locale].dispute.notice,
    cookie_settings_label: t(locale, "Cookie settings", "Definições de cookies"),
    email: "hello@loftymunchies.com",
    instagram: webLink("https://www.instagram.com/lofty.munchies/"),
    linkedin: { link_type: "Any" },
  }));

  const row = (uids: string[]) => uids.map((uid) => ({ brand: rel(brandBy[uid]) }));
  const gridOrder = ["aquela-kombucha", "why-not", "klaaark", "better-with", "tarwi", "im-nat", "incribel", "pepita", "biobarra", "oh-my-snacks", "paparico", "bettery", "corial", "gutsy-captain", "hey-kay", "vitalshot", "urban-foods", "sunlover", "perfect-peaks", "truppi", "fruut", "frutacool", "nau-do-cacau", "spalls", "pace", "gluoff"];
  const allBrands = [...BRANDS].sort((a, b) => gridOrder.indexOf(a.uid) - gridOrder.indexOf(b.uid)).map((b) => ({ brand: rel(brandBy[b.uid]) }));
  const locGroup = locations.map((d) => ({ location: rel(d) }));
  const faqGroup = (uids: string[]) => uids.map((uid) => ({ item: rel(faq(uid)) }));

  const meta = (title: string, description: string, noindex = false) => ({
    meta_title: title,
    meta_description: description,
    og_image: image("/images/snackpile.webp", "Lofty", 1600, 1200),
    noindex,
  });

  const homeSlices = [
    sl("home-hero", "hero", "homeVisual", {
      eyebrow: t(locale, "Healthy snacking for workplaces · Lisboa", "Snacks saudáveis para o trabalho · Lisboa"),
      title: heading(t(locale, "Feel-good snacks,\nmade in Portugal.", "Snacks que sabem bem,\nfeitos em Portugal."), t(locale, "made in Portugal.", "feitos em Portugal.")),
      body: paragraphs([t(locale, "Say goodbye to the same old snack drawer. We curate the best healthy snacks from independent Portuguese makers and bring them to your workplace, in weekly snack boxes or our own vending machines.", "Diga adeus à gaveta dos snacks de sempre. Escolhemos os melhores snacks saudáveis de pequenos produtores portugueses e levamo-los até ao seu local de trabalho, em caixas semanais ou nas nossas próprias máquinas de vending.")]),
      primary_label: t(locale, "Explore snack boxes →", "Conhecer as caixas →"),
      primary_link: webLink(p["snack-boxes"]),
      secondary_label: t(locale, "Host a vending machine", "Receber uma máquina"),
      secondary_link: webLink(p.vending),
      image: image("/images/cut-machine.webp", "Lofty vending machine", 605, 1000),
      badges: [
        { title: t(locale, "Stocked weekly", "Reposta todas as semanas"), text: t(locale, "Tracked remotely, never empty", "Monitorizada à distância, nunca vazia"), is_example: false },
        { title: t(locale, "25+ local brands", "25+ marcas locais"), text: t(locale, "Sweet, savoury & functional", "Doces, salgados e funcionais"), is_example: false },
      ],
      checks: [
        { text: t(locale, "No installation fee", "Sem custos de instalação") },
        { text: t(locale, "Weekly restocks", "Reposição semanal") },
        { text: t(locale, "Local makers", "Produtores locais") },
      ],
    }),
    sl("home-proof", "proof_strip", "logosAndStats", {
      label: t(locale, "Snacking at", "Presentes em"),
      logos: clientLogos(),
      stats: [
        { value: "8", label: t(locale, "Machines in Lisbon", "Máquinas em Lisboa"), is_example: false },
        { value: t(locale, "Weekly", "Semanais"), label: t(locale, "Deliveries", "Entregas"), is_example: false },
        { value: "25+", label: t(locale, "Local brands", "Marcas locais"), is_example: false },
      ],
      example_label: t(locale, "example", "exemplo"),
    }),
    sl("home-mq", "claim_marquee", "default", {
      items: [
        { text: t(locale, "Natural ingredients", "Ingredientes naturais") },
        { text: t(locale, "Portuguese makers", "Produtores portugueses") },
        { text: t(locale, "Plant-powered", "Base vegetal") },
        { text: t(locale, "Design-forward brands", "Marcas com design") },
        { text: t(locale, "Sustainably sourced", "Cadeias curtas") },
      ],
    }),
    sl("home-offers", "offer_panels", "twoUp", {
      eyebrow: t(locale, "What we do", "O que fazemos"),
      title: heading(t(locale, "Two ways to\nsnack better at work.", "Duas formas de\npetiscar melhor no trabalho.")),
      intro: paragraphs([t(locale, "Choose a weekly snack box for your team or a Lofty machine for your building. We take care of everything else.", "Escolha uma caixa semanal para a sua equipa ou uma máquina Lofty para o seu edifício. Nós tratamos do resto.")]),
      panels: [
        {
          tag: t(locale, "01 · For teams", "01 · Para equipas"),
          image: image("/images/cut-snackpile.webp", t(locale, "Lofty snack selection", "Seleção de snacks Lofty"), 1000, 998),
          image_style: "cutout",
          title: t(locale, "Curated snack boxes", "Caixas de snacks"),
          body: paragraphs([t(locale, "A rotating mix of savoury, sweet and functional snacks, plus local drinks if you like, delivered in colourful foldable crates.", "Uma seleção que vai mudando, com snacks salgados, doces e funcionais (e bebidas locais, se quiser), entregue em caixas dobráveis cheias de cor.")]),
          bullets: bulletList([
            t(locale, "Weekly or bi-weekly, on Mondays", "Semanal ou quinzenal, às segundas"),
            t(locale, "New picks every 1–2 weeks", "Novidades a cada 1–2 semanas"),
            t(locale, "Sized to your team", "À medida da sua equipa"),
            t(locale, "Add drinks or Lisbon-roasted coffee", "Junte bebidas ou café lisboeta"),
          ]),
          primary_label: t(locale, "Request a tailored quote →", "Pedir orçamento à medida →"),
          primary_link: webLink(`${p["snack-boxes"]}#quote`),
          secondary_label: t(locale, "How it works", "Como funciona"),
          secondary_link: webLink(p["snack-boxes"]),
        },
        {
          tag: t(locale, "02 · For hosts", "02 · Para espaços"),
          image: image("/images/machine.webp", "Lofty vending machine", 1200, 1600),
          image_style: "photo",
          title: t(locale, "Lofty vending machines", "Máquinas de vending Lofty"),
          body: paragraphs([t(locale, "A beautifully wrapped machine for spaces with 100+ daily visitors, on a simple monthly service & maintenance plan, quoted for your space.", "Uma máquina que não passa despercebida, para espaços com mais de 100 visitas por dia, com um plano mensal simples de serviço e manutenção e um orçamento à medida do seu espaço.")]),
          bullets: bulletList([
            t(locale, "No installation fee", "Sem custos de instalação"),
            t(locale, "Restocked weekly", "Reposição semanal"),
            t(locale, "Remote stock monitoring", "Stock monitorizado à distância"),
            t(locale, "Card payments, no cash needed", "Pagamento com cartão, sem dinheiro"),
          ]),
          primary_label: t(locale, "Host a machine →", "Receber uma máquina →"),
          primary_link: webLink(`${p.vending}#quote`),
          secondary_label: t(locale, "How hosting works", "Como funciona"),
          secondary_link: webLink(p.vending),
        },
      ],
    }),
    sl("home-brands", "brand_wall", "marquee", {
      eyebrow: t(locale, "On our shelves", "Nas nossas prateleiras"),
      title: heading(t(locale, "The makers behind\nevery bite.", "As marcas por trás\nde cada dentada.")),
      intro: paragraphs([t(locale, "Independent, design-forward brands we have tasted, met and love. Discover their snacks on the Brands page.", "Marcas independentes e com design, que provámos, conhecemos e adoramos. Descubra os snacks de cada uma na página Marcas.")]),
      row_one: row(ROW_ONE),
      row_two: row(ROW_TWO),
      footer_note: t(locale, "A selection of the brands we stock.", "Uma seleção das marcas que temos."),
      cta_label: t(locale, "Meet all our brands →", "Conhecer todas as marcas →"),
      cta_link: webLink(p.brands),
    }),
    sl("home-claims", "claim_grid", "four", {
      items: [
        { color: "orange", title: t(locale, "Portuguese brands", "Marcas portuguesas"), text: t(locale, "We champion independent makers from across Portugal.", "Damos palco a pequenos produtores de todo o país.") },
        { color: "green", title: t(locale, "Healthier choices", "Mais saudável"), text: t(locale, "Natural ingredients, less sugar, nothing artificial.", "Ingredientes naturais, menos açúcar, nada de artificial.") },
        { color: "yellow", title: t(locale, "Sustainable", "Pegada mais leve"), text: t(locale, "Local sourcing and short supply chains wherever we can.", "Produção local e cadeias curtas sempre que possível.") },
        { color: "purple", title: t(locale, "Effortless", "Zero dores de cabeça"), text: t(locale, "Stocking, servicing and restocking are all on us.", "Abastecimento, assistência e reposição ficam por nossa conta.") },
      ],
    }),
    sl("home-map", "machine_map", "listAndMap", {
      eyebrow: t(locale, "Find us", "Onde estamos"),
      title: heading(t(locale, "8 spaces,\n8 machines.", "8 espaços,\n8 máquinas.")),
      intro: paragraphs([t(locale, "IDEA Spaces, LACS, DeHouse, Venture X and Impact Hub, one machine in each.", "IDEA Spaces, LACS, DeHouse, Venture X e Impact Hub, uma máquina em cada.")]),
      locations: locGroup,
      map_credit: t(locale, "Map data © OpenStreetMap contributors", "Dados do mapa © contribuidores do OpenStreetMap"),
    }),
    sl("home-founders", "founder_story", "imageLeft", {
      eyebrow: t(locale, "Our story", "A nossa história"),
      title: heading(t(locale, "Made in Lisbon,\nby Fyodor & Alex.", "Criada em Lisboa,\npelo Fyodor e pela Alex.")),
      body: paragraphs([
        t(locale, "When we made Lisbon home and worked from spaces across the city, we missed healthy local snacks that were easy to discover. So we teamed up with innovative Portuguese makers. Lofty is how we bring them to the places people work.", "Quando fizemos de Lisboa a nossa casa e começámos a trabalhar a partir de vários espaços da cidade, sentimos falta de snacks saudáveis e locais, fáceis de descobrir. Por isso, juntámo-nos a produtores portugueses inovadores. A Lofty é a forma de os levarmos até onde as pessoas trabalham."),
        t(locale, "Healthy? Yes. Boring? Never.", "Saudável? Sim. Aborrecido? Nunca."),
      ]),
      image: image("/images/founders.webp", "Fyodor and Alex", 1800, 1200),
      signature: "Fyodor & Alex",
      cta_label: t(locale, "Read our story →", "Ler a nossa história →"),
      cta_link: webLink(p.about),
    }),
    sl("home-faq", "faq", "withContactCard", {
      eyebrow: t(locale, "FAQ", "Perguntas frequentes"),
      title: heading(t(locale, "Good questions.", "Boas perguntas.")),
      intro: paragraphs([t(locale, "The essentials on snack boxes, machines and how we work.", "O essencial sobre as caixas, as máquinas e a forma como trabalhamos.")]),
      items: faqGroup(["cost", "fit", "delivery", "inside", "diet", "restock"]),
      card_title: t(locale, "Still curious?", "Mais perguntas?"),
      card_text: t(locale, "hello@loftymunchies.com\nor message us on WhatsApp", "hello@loftymunchies.com\nou fale connosco no WhatsApp"),
    }),
    sl("home-cta", "cta_banner", "twoButtons", {
      title: heading(t(locale, "Bring Lofty to\nyour workplace.", "Leve a Lofty\npara o trabalho.")),
      body: paragraphs([t(locale, "Tell us about your team or space and we will come back with a tailored proposal.", "Fale-nos da sua equipa ou do seu espaço e enviamos uma proposta à medida.")]),
      cta1_label: t(locale, "Snack boxes →", "Caixas de snacks →"),
      cta1_link: webLink(`${p["snack-boxes"]}#quote`),
      cta2_label: t(locale, "Vending machines", "Máquinas de vending"),
      cta2_link: webLink(`${p.vending}#quote`),
    }),
  ];

  docs.push(envelope(locale, "homepage", null, {
    slices: homeSlices,
    ...meta(
      t(locale, "Lofty — Feel-good snacks, made in Portugal", "Lofty — Snacks que sabem bem, feitos em Portugal"),
      t(locale, "Healthy snacks from Portuguese makers, for Lisbon workplaces. Weekly snack boxes and card-only vending machines. No installation fee. A tailored quote.", "Snacks saudáveis de produtores portugueses, para locais de trabalho em Lisboa. Caixas semanais e máquinas só com cartão. Sem custos de instalação. Orçamento à medida."),
    ),
  }));

  docs.push(envelope(locale, "page", "snack-boxes", {
    slices: [
      sl("box-hero", "hero", "imageRight", {
        eyebrow: t(locale, "For teams", "Para equipas"),
        title: heading(t(locale, "A better snack drawer,\ndelivered on Mondays.", "Uma gaveta de snacks melhor,\nentregue às segundas.")),
        body: paragraphs([t(locale, "A rotating mix of savoury, sweet and functional snacks from Portuguese makers, in colourful foldable crates. Sized to your team. Always a tailored quote.", "Uma seleção rotativa de snacks salgados, doces e funcionais de produtores portugueses, em caixas dobráveis cheias de cor. À medida da sua equipa. Sempre com orçamento à medida.")]),
        primary_label: t(locale, "Request a tailored quote →", "Pedir orçamento à medida →"),
        primary_link: webLink(`${p["snack-boxes"]}#quote`),
        secondary_label: t(locale, "See the makers", "Ver os produtores"),
        secondary_link: webLink(p.brands),
        image: image("/images/box-spread.webp", t(locale, "A Lofty snack box spread", "Uma caixa de snacks Lofty"), 1600, 1200),
        checks: [
          { text: t(locale, "Weekly or bi-weekly", "Semanal ou quinzenal") },
          { text: t(locale, "Monday delivery", "Entrega à segunda") },
          { text: t(locale, "Pause for holidays", "Pausa nas férias") },
        ],
      }),
      sl("box-how", "how_it_works", "horizontal", {
        eyebrow: t(locale, "How it works", "Como funciona"),
        title: heading(t(locale, "Tell us about the team.\nWe do the rest.", "Fale-nos da equipa.\nNós tratamos do resto.")),
        intro: paragraphs([t(locale, "No menu to manage and no standing order you have to rethink every Friday.", "Não há uma ementa para gerir nem uma encomenda fixa para repensar todas as sextas.")]),
        steps: [
          { number: "01", title: t(locale, "Team and days", "Equipa e dias"), text: t(locale, "Tell us your headcount, which days people are in, and any dietary needs.", "Diga-nos quantas pessoas são, que dias estão no escritório e se há restrições alimentares.") },
          { number: "02", title: t(locale, "A tailored mix", "Uma seleção à medida"), text: t(locale, "We build a savoury, sweet and functional mix, with drinks or Lisbon-roasted coffee if you want them.", "Montamos uma seleção salgada, doce e funcional, com bebidas ou café torrado em Lisboa, se quiser.") },
          { number: "03", title: t(locale, "Monday crates", "Caixas à segunda"), text: t(locale, "Delivery on Mondays, weekly or every two weeks, in colourful foldable crates.", "Entrega às segundas, todas as semanas ou de quinze em quinze dias, em caixas dobráveis cheias de cor.") },
          { number: "04", title: t(locale, "It keeps moving", "A seleção mexe-se"), text: t(locale, "New picks every one to two weeks. Pause the whole thing over holidays.", "Novidades a cada uma ou duas semanas. Pode pausar tudo nas férias.") },
        ],
      }),
      sl("box-inside", "image_text", "imageRight", {
        eyebrow: t(locale, "In the box", "Dentro da caixa"),
        title: heading(t(locale, "Savoury, sweet\nand functional.", "Salgado, doce\ne funcional.")),
        body: paragraphs([
          t(locale, "Portuguese makers only, tasted by us. Optional local sodas and kombucha. Optional coffee beans from a Lisbon roastery. Seasonal gift boxes when the calendar calls for them.", "Só produtores portugueses, provados por nós. Refrigerantes e kombucha locais, se quiser. Café em grão de uma torrefação de Lisboa, se quiser. Caixas de oferta sazonais quando o calendário pede."),
          t(locale, "We do not fill boxes with fresh food. This is a dry-snack delivery.", "Não enchemos caixas com comida fresca. É uma entrega de snacks secos."),
        ]),
        image: image("/images/box-table.webp", t(locale, "Snacks packed for an office", "Snacks preparados para um escritório"), 1600, 1200),
        cta_label: t(locale, "Request a tailored quote →", "Pedir orçamento à medida →"),
        cta_link: webLink(`${p["snack-boxes"]}#quote`),
      }),
      sl("box-gallery", "gallery", "bestsellers", {
        eyebrow: t(locale, "A look inside", "Por dentro"),
        title: heading(t(locale, "Our bestsellers.", "Os mais vendidos.")),
        tiles: [
          { image: image("https://images.prismic.io/292cbe87/M_C6-9YpczAlLyTx_bestseller-bettery-caramel-bar.png?auto=format,compress", "Bettery Caramel Zero Bar", 900, 268), background: "Yellow", sticker: t(locale, "Best seller", "Mais vendido"), brand: "Bettery", description: t(locale, "Caramel Zero Bar: 15 g of plant protein and zero sugars.", "Barra Zero de caramelo: 15 g de proteína vegetal e zero açúcares."), link: webLink(`${p.brands}`) },
          { image: image("https://images.prismic.io/292cbe87/KjVefiTHzg4OtzQG_bestseller-why-not-peach-ginger.png?auto=format,compress", "Why Not peach and ginger soda can", 495, 900), background: "Purple", sticker: t(locale, "Organic", "Biológico"), brand: "Why Not", description: t(locale, "Peach and ginger fruit soda, lightly fizzy.", "Refrigerante de pêssego e gengibre, com gás leve."), link: webLink(`${p.brands}`) },
          { image: image("https://images.prismic.io/292cbe87/7yAKNZ7dgyCC45Dr_bestseller-ohmysnacks-protein-cake.png?auto=format,compress", "Oh!MySnacks Protein Cake pack", 886, 900), background: "Peach", sticker: t(locale, "Protein", "Proteína"), brand: "Oh!MySnacks", description: t(locale, "Protein cake with collagen and no added sugar.", "Bolo proteico com colagénio e sem açúcar adicionado."), link: webLink(`${p.brands}`) },
          { image: image("https://images.prismic.io/292cbe87/nF-QAVlDd60vxQeC_bestseller-urban-foods-hummus-chips.png?auto=format,compress", "Urban Foods Hummus Chips pack", 319, 534), background: "Orange", sticker: t(locale, "Vegan", "Vegan"), brand: "Urban Foods", description: t(locale, "Crunchy chickpea chips, made in Portugal.", "Chips crocantes de grão-de-bico, feitas em Portugal."), link: webLink(`${p.brands}`) },
          { image: image("https://images.prismic.io/292cbe87/iqi7oZ77i4Ysaa3e_bestseller-hey-kay-energy.png?auto=format,compress", "Hey Kay Energy can", 327, 900), background: "Green", sticker: "22 kcal", brand: "Hey Kay", description: t(locale, "Organic soda with yerba mate and lemon.", "Refrigerante biológico com erva-mate e limão."), link: webLink(`${p.brands}`) },
        ],
        cta_label: t(locale, "See all our brands →", "Ver todas as marcas →"),
        cta_link: webLink(p.brands),
      }),
      sl("box-brands", "brand_wall", "marquee", {
        eyebrow: t(locale, "In rotation", "Em rotação"),
        title: heading(t(locale, "Makers we\nkeep coming back to.", "Produtores a que\nvoltamos sempre.")),
        intro: paragraphs([t(locale, "The mix changes. The standard does not.", "A seleção muda. A exigência não.")]),
        row_one: row(ROW_ONE),
        row_two: row(ROW_TWO),
        footer_note: t(locale, "A selection of the brands we stock.", "Uma seleção das marcas que temos."),
        cta_label: t(locale, "Meet all our brands →", "Conhecer todas as marcas →"),
        cta_link: webLink(p.brands),
      }),
      sl("box-faq", "faq", "plain", {
        eyebrow: t(locale, "Snack boxes", "Caixas de snacks"),
        title: heading(t(locale, "Before you ask.", "Antes de perguntar.")),
        intro: paragraphs([t(locale, "Deliveries, what is in a box, and dietary needs.", "Entregas, o que vem na caixa e restrições alimentares.")]),
        items: faqGroup(["delivery", "inside", "diet", "area", "fresh"]),
      }),
      sl("box-form", "hubspot_form", "split", {
        title: heading(t(locale, "Request a\nsnack box quote.", "Pedir orçamento\nde uma caixa.")),
        intro: paragraphs([t(locale, "Tell us the team size, how often people are in, and whether you want drinks or coffee. We reply with a tailored quote. There is no price list.", "Diga-nos o tamanho da equipa, quantos dias estão no escritório e se quer bebidas ou café. Respondemos com um orçamento à medida. Não há tabela de preços.")]),
        form_selector: "snackbox",
        portal_id: "",
        form_id: "",
        region: "eu1",
        consent_note: t(locale, "We use your details only to reply to this quote. See the privacy policy.", "Usamos os dados apenas para responder a este pedido. Veja a política de privacidade."),
        fallback_text: t(locale, "The quote form opens once marketing cookies are allowed. Until then, email us or send a WhatsApp.", "O formulário abre quando autorizar cookies de marketing. Até lá, escreva-nos ou mande um WhatsApp."),
      }),
    ],
    ...meta(
      t(locale, "Snack boxes for offices", "Caixas de snacks para escritórios"),
      t(locale, "Weekly or bi-weekly snack boxes from Portuguese makers, delivered in Lisbon on Mondays. A tailored quote for your team.", "Caixas semanais ou quinzenais de produtores portugueses, entregues em Lisboa às segundas. Um orçamento à medida da sua equipa."),
    ),
  }));

  docs.push(envelope(locale, "page", "vending", {
    slices: [
      sl("vend-hero", "hero", "imageRight", {
        eyebrow: t(locale, "For hosts", "Para espaços"),
        title: heading(t(locale, "A Lofty machine\nfor your space.", "Uma máquina Lofty\npara o seu espaço.")),
        body: paragraphs([t(locale, "Eight machines already run in Lisbon coworkings. Card payments only, stock tracked remotely, restocked every week. No installation fee: hosting sits on a simple monthly service and maintenance plan, quoted for your space.", "Já há oito máquinas em coworkings de Lisboa. Pagamento só com cartão, stock acompanhado à distância, reposição todas as semanas. Sem custos de instalação: acolher uma máquina fica num plano mensal simples de serviço e manutenção, orçamentado para o seu espaço.")]),
        primary_label: t(locale, "Request a tailored quote →", "Pedir orçamento à medida →"),
        primary_link: webLink(`${p.vending}#quote`),
        secondary_label: t(locale, "See the map", "Ver o mapa"),
        secondary_link: webLink(`${p.vending}#map`),
        image: image("/images/machine-hall.webp", t(locale, "A Lofty machine in a Lisbon workspace", "Uma máquina Lofty num espaço de trabalho em Lisboa"), 1200, 1600),
        checks: [
          { text: t(locale, "No installation fee", "Sem custos de instalação") },
          { text: t(locale, "Weekly restocks", "Reposição semanal") },
          { text: t(locale, "Remote monitoring", "Monitorização à distância") },
          { text: t(locale, "Card payments, no cash needed", "Pagamento com cartão, sem dinheiro") },
        ],
      }),
      sl("vend-why", "claim_grid", "three", {
        items: [
          { color: "orange", title: t(locale, "No installation fee", "Sem custos de instalação"), text: t(locale, "A simple monthly service and maintenance plan, quoted for your space. No price on this site.", "Um plano mensal simples de serviço e manutenção, orçamentado para o seu espaço. Sem preços neste site.") },
          { color: "green", title: t(locale, "Card only", "Só cartão"), text: t(locale, "People pay by card. There is no cash to collect, count or secure.", "Paga-se com cartão. Não há dinheiro para recolher, contar ou guardar.") },
          { color: "purple", title: t(locale, "We see the stock", "Vemos o stock"), text: t(locale, "Telemetry tells us what is running low, and we restock at least once a week.", "A telemetria diz-nos o que está a acabar, e repomos pelo menos uma vez por semana.") },
        ],
      }),
      sl("vend-how", "how_it_works", "horizontal", {
        eyebrow: t(locale, "Hosting", "Acolher uma máquina"),
        title: heading(t(locale, "From a note\nto a restock route.", "De uma mensagem\na uma rota de reposição.")),
        intro: paragraphs([t(locale, "Four steps. No installation fee at the end of them.", "Quatro passos. Sem custos de instalação no fim.")]),
        steps: [
          { number: "01", title: t(locale, "Enquiry", "Pedido"), text: t(locale, "Tell us the space, the neighbourhood and roughly how many people pass through.", "Diga-nos o espaço, a zona e, em linhas gerais, quantas pessoas passam por lá.") },
          { number: "02", title: t(locale, "Site check", "Visita ao espaço"), text: t(locale, "We look at footfall, power and a sensible place to stand the machine.", "Vemos o movimento, a energia e um sítio sensato para a máquina.") },
          { number: "03", title: t(locale, "Installation", "Instalação"), text: t(locale, "We install it. There is no installation fee. The machine stays ours.", "Instalamos. Não há custos de instalação. A máquina continua a ser nossa.") },
          { number: "04", title: t(locale, "The weekly round", "A ronda semanal"), text: t(locale, "Restocks, cleaning, servicing and remote stock monitoring, on the monthly plan.", "Reposição, limpeza, assistência e monitorização do stock, no plano mensal.") },
        ],
      }),
      sl("vend-plan", "plan_features", "default", {
        eyebrow: t(locale, "The plan", "O plano"),
        title: heading(t(locale, "Service and maintenance,\nquoted for your space.", "Serviço e manutenção,\nà medida do seu espaço.")),
        intro: paragraphs([t(locale, "Every host is on a simple monthly service and maintenance plan. We do not list a price, because the quote depends on the space.", "Cada espaço tem um plano mensal simples de serviço e manutenção. Não publicamos um preço, porque o orçamento depende do espaço.")]),
        features: [
          { title: t(locale, "Stocking", "Reposição"), text: t(locale, "A full round at least once a week, with Portuguese makers on the shelves.", "Uma ronda completa pelo menos uma vez por semana, com produtores portugueses nas prateleiras.") },
          { title: t(locale, "Servicing", "Assistência"), text: t(locale, "We keep the machine running and deal with anything that needs a hand.", "Mantemos a máquina a funcionar e tratamos do que precisar de atenção.") },
          { title: t(locale, "Cleaning", "Limpeza"), text: t(locale, "The machine is cleaned on the same visits.", "A máquina é limpa nas mesmas visitas.") },
          { title: t(locale, "Monitoring", "Monitorização"), text: t(locale, "Remote telemetry, so we know what sold before we arrive.", "Telemetria à distância, para sabermos o que se vendeu antes de chegarmos.") },
        ],
        note: t(locale, "No installation fee. Card payments only. A tailored quote for every space.", "Sem custos de instalação. Pagamento só com cartão. Um orçamento à medida para cada espaço."),
        cta_label: t(locale, "Request a tailored quote →", "Pedir orçamento à medida →"),
        cta_link: webLink(`${p.vending}#quote`),
      }),
      sl("vend-logos", "proof_strip", "logosOnly", {
        label: t(locale, "Already snacking at", "Já estão em"),
        logos: clientLogos(),
      }),
      sl("vend-map", "machine_map", "listAndMap", {
        eyebrow: t(locale, "Find us", "Onde estamos"),
        title: heading(t(locale, "8 spaces,\n8 machines.", "8 espaços,\n8 máquinas.")),
        intro: paragraphs([t(locale, "IDEA Spaces, LACS, DeHouse, Venture X and Impact Hub, one machine in each.", "IDEA Spaces, LACS, DeHouse, Venture X e Impact Hub, uma máquina em cada.")]),
        locations: locGroup,
        map_credit: t(locale, "Map data © OpenStreetMap contributors", "Dados do mapa © contribuidores do OpenStreetMap"),
      }),
      sl("vend-gallery", "gallery", "grid", {
        eyebrow: t(locale, "In place", "No sítio"),
        title: heading(t(locale, "Machines,\nnot mockups.", "Máquinas,\nnão maquetes.")),
        images: [
          { image: image("/images/machine-hall.webp", t(locale, "Lofty machine in a bright hall", "Máquina Lofty num átrio claro"), 1200, 1600), caption: t(locale, "In a Lisbon workspace", "Num espaço de Lisboa") },
          { image: image("/images/machine-stair.webp", t(locale, "Lofty machine by a staircase", "Máquina Lofty junto a uma escada"), 1200, 1600), caption: t(locale, "On the way through", "No caminho") },
          { image: image("/images/machine-space.webp", t(locale, "Lofty machine beside a seating area", "Máquina Lofty junto a uma zona de estar"), 600, 800), caption: t(locale, "Next to the seats", "Junto aos lugares") },
          { image: image("/images/machine.webp", t(locale, "Close view of a Lofty machine", "Pormenor de uma máquina Lofty"), 1200, 1600), caption: t(locale, "Card payments only", "Só cartão") },
        ],
      }),
      sl("vend-faq", "faq", "plain", {
        eyebrow: t(locale, "Hosting", "Acolher"),
        title: heading(t(locale, "The practical bits.", "A parte prática.")),
        intro: paragraphs([t(locale, "Fit, payments, power and the monthly plan.", "Encaixe, pagamentos, energia e o plano mensal.")]),
        items: faqGroup(["cost", "fit", "payments", "restock", "power"]),
      }),
      sl("vend-form", "hubspot_form", "split", {
        title: heading(t(locale, "Host a\nLofty machine.", "Receber uma\nmáquina Lofty.")),
        intro: paragraphs([t(locale, "Tell us the space and roughly how many people pass through. We reply with a tailored quote for the monthly service and maintenance plan. No installation fee, and no price on this page.", "Fale-nos do espaço e, em linhas gerais, de quantas pessoas passam por lá. Respondemos com um orçamento à medida do plano mensal de serviço e manutenção. Sem custos de instalação, e sem preços nesta página.")]),
        form_selector: "vending",
        portal_id: "",
        form_id: "",
        region: "eu1",
        consent_note: t(locale, "We use your details only to reply about hosting a machine.", "Usamos os dados apenas para responder sobre uma máquina."),
        fallback_text: t(locale, "The enquiry form opens once marketing cookies are allowed. Until then, email us or send a WhatsApp.", "O formulário abre quando autorizar cookies de marketing. Até lá, escreva-nos ou mande um WhatsApp."),
      }),
    ],
    ...meta(
      t(locale, "Vending machines for Lisbon workplaces", "Máquinas de vending para espaços em Lisboa"),
      t(locale, "Host a Lofty snack machine. No installation fee, card payments only, weekly restocks and remote monitoring. A tailored quote for your space.", "Acolha uma máquina de snacks Lofty. Sem custos de instalação, pagamento só com cartão, reposição semanal e monitorização à distância. Orçamento à medida."),
    ),
  }));

  docs.push(envelope(locale, "page", "brands", {
    slices: [
      sl("brands-hero", "hero", "simple", {
        eyebrow: t(locale, "The makers", "Os produtores"),
        title: heading(t(locale, "Independent brands,\ntasted by us.", "Marcas independentes,\nprovadas por nós.")),
        body: paragraphs([t(locale, "We meet the people who make the snacks, taste the range, and only then put them in a box or a machine.", "Conhecemos quem faz os snacks, provamos a gama e só depois os pomos numa caixa ou numa máquina.")]),
        primary_label: t(locale, "Become a Lofty brand", "Ser uma marca Lofty"),
        primary_link: webLink(`${p.faq}#contact`),
        secondary_label: "",
        secondary_link: { link_type: "Any" },
      }),
      sl("brands-grid", "brand_wall", "grid", {
        eyebrow: t(locale, "On our shelves", "Nas nossas prateleiras"),
        title: heading(t(locale, "Filter by\nwhat you feel like.", "Filtre pelo\nque lhe apetece.")),
        intro: paragraphs([t(locale, "Savoury, sweet, functional and drinks.", "Salgados, doces, funcionais e bebidas.")]),
        brands: allBrands,
        footer_note: "",
        cta_label: "",
        cta_link: { link_type: "Any" },
      }),
      sl("brands-how", "image_text", "imageLeft", {
        eyebrow: t(locale, "How we choose", "Como escolhemos"),
        title: heading(t(locale, "Taste, ingredients,\nand a real person.", "Sabor, ingredientes\ne uma pessoa real.")),
        body: paragraphs([t(locale, "We look for natural ingredients, less sugar and a maker we can call. Local sourcing and short supply chains win when the snack is good enough. If you make something we should be stocking, write to us and choose “brand” as the topic.", "Procuramos ingredientes naturais, menos açúcar e um produtor a quem possamos ligar. A produção local e as cadeias curtas ganham quando o snack é suficientemente bom. Se faz alguma coisa que devíamos ter, escreva-nos e escolha o tema “marca”.")]),
        image: image("/images/box-wood.webp", t(locale, "A pile of Portuguese snacks", "Uma pilha de snacks portugueses"), 800, 600),
        cta_label: t(locale, "Write to us →", "Escreva-nos →"),
        cta_link: webLink(`${p.faq}#contact`),
      }),
      sl("brands-cta", "cta_banner", "twoButtons", {
        title: heading(t(locale, "Put them in\nyour workplace.", "Leve-os para\no seu espaço.")),
        body: paragraphs([t(locale, "A box for the team, or a machine for the building.", "Uma caixa para a equipa, ou uma máquina para o edifício.")]),
        cta1_label: t(locale, "Snack boxes →", "Caixas de snacks →"),
        cta1_link: webLink(p["snack-boxes"]),
        cta2_label: t(locale, "Vending machines", "Máquinas de vending"),
        cta2_link: webLink(p.vending),
      }),
    ],
    ...meta(
      t(locale, "Portuguese snack brands", "Marcas portuguesas de snacks"),
      t(locale, "The independent Portuguese makers Lofty stocks in snack boxes and vending machines.", "Os produtores portugueses independentes que a Lofty tem nas caixas e nas máquinas."),
    ),
  }));

  docs.push(envelope(locale, "page", "about", {
    slices: [
      sl("about-hero", "hero", "simple", {
        eyebrow: t(locale, "About", "Sobre nós"),
        title: heading(t(locale, "Made in Lisbon,\nby Fyodor & Alex.", "Criada em Lisboa,\npelo Fyodor e pela Alex.")),
        body: paragraphs([t(locale, "Lofty is a healthy dry-snack company. We run snack boxes and eight vending machines for workplaces in Lisbon. We do not do fresh food or lunches.", "A Lofty é uma empresa de snacks secos e saudáveis. Fazemos caixas de snacks e operamos oito máquinas de vending para locais de trabalho em Lisboa. Não fazemos comida fresca nem almoços.")]),
        primary_label: t(locale, "Get a quote", "Pedir orçamento"),
        primary_link: webLink(p["snack-boxes"]),
        secondary_label: t(locale, "Write to us", "Escreva-nos"),
        secondary_link: webLink(p.faq),
      }),
      sl("about-story", "founder_story", "imageLeft", {
        eyebrow: t(locale, "Our story", "A nossa história"),
        title: heading(t(locale, "Healthy?\nYes. Boring? Never.", "Saudável?\nSim. Aborrecido? Nunca.")),
        body: paragraphs([
          t(locale, "When we made Lisbon home and worked from spaces across the city, we missed healthy local snacks that were easy to discover. So we teamed up with innovative Portuguese makers. Lofty is how we bring them to the places people work.", "Quando fizemos de Lisboa a nossa casa e começámos a trabalhar a partir de vários espaços da cidade, sentimos falta de snacks saudáveis e locais, fáceis de descobrir. Por isso, juntámo-nos a produtores portugueses inovadores. A Lofty é a forma de os levarmos até onde as pessoas trabalham."),
          t(locale, "The company behind Lofty is MANDALA CROCANTE - UNIPESSOAL LDA, Rua Guarda-Mor 39, 2.º, 1200-681 Lisboa.", "A sociedade por trás da Lofty é a MANDALA CROCANTE - UNIPESSOAL LDA, Rua Guarda-Mor 39, 2.º, 1200-681 Lisboa."),
        ]),
        image: image("/images/founders-brick.webp", "Alex and Fyodor", 1600, 1067),
        signature: "Fyodor & Alex",
        cta_label: "",
        cta_link: { link_type: "Any" },
      }),
      sl("about-values", "claim_grid", "four", {
        items: [
          { color: "orange", title: t(locale, "Portuguese brands", "Marcas portuguesas"), text: t(locale, "Independent makers, met in person.", "Produtores independentes, conhecidos pessoalmente.") },
          { color: "green", title: t(locale, "Healthier choices", "Mais saudável"), text: t(locale, "Natural ingredients, less sugar, nothing artificial.", "Ingredientes naturais, menos açúcar, nada de artificial.") },
          { color: "yellow", title: t(locale, "Short chains", "Cadeias curtas"), text: t(locale, "Local sourcing wherever the snack earns it.", "Produção local sempre que o snack o merece.") },
          { color: "purple", title: t(locale, "Show up", "Aparecemos"), text: t(locale, "Weekly restocks, and someone answers hello@.", "Reposição semanal, e alguém responde ao hello@.") },
        ],
      }),
      sl("about-team", "team_grid", "default", {
        eyebrow: t(locale, "The two of us", "Nós os dois"),
        title: heading(t(locale, "Fyodor & Alex.", "Fyodor e Alex.")),
        members: [
          { photo: image("/images/founders.webp", "Fyodor and Alex", 1800, 1200), name: "Fyodor", role: t(locale, "Co-founder", "Cofundador"), bio: t(locale, "Chief Crunch Maestro, problem-solver and resident vending machine whisperer. Usually the face our clients see.", "Chief Crunch Maestro, solucionador de problemas e encantador de máquinas de vending. Normalmente, é a cara que os nossos clientes veem.") },
          { photo: image("/images/founders-wide.webp", "Alex and Fyodor", 1600, 1067), name: "Alex", role: t(locale, "Co-founder", "Cofundadora"), bio: t(locale, "Chief Snacking Officer, international comms expert, and first in line for anything new. If there's a snack worth talking about, she's already told everyone.", "Chief Snacking Officer, especialista em comunicação internacional e sempre a primeira a experimentar tudo o que é novo. Se há um snack que vale a pena, ela já contou a toda a gente.") },
        ],
      }),
      sl("about-cta", "cta_banner", "twoButtons", {
        title: heading(t(locale, "Come and\nsay hello.", "Venha dizer\nolá.")),
        body: paragraphs([t(locale, "A box, a machine, or a brand we should meet.", "Uma caixa, uma máquina, ou uma marca que devíamos conhecer.")]),
        cta1_label: t(locale, "Get a quote", "Pedir orçamento"),
        cta1_link: webLink(p["snack-boxes"]),
        cta2_label: t(locale, "Contact", "Contacto"),
        cta2_link: webLink(p.faq),
      }),
    ],
    ...meta(
      t(locale, "About Lofty", "Sobre a Lofty"),
      t(locale, "Lofty is Fyodor and Alex’s healthy snack company in Lisbon. Snack boxes, eight vending machines, Portuguese makers.", "A Lofty é a empresa de snacks saudáveis do Fyodor e da Alex, em Lisboa. Caixas, oito máquinas e produtores portugueses."),
    ),
  }));

  docs.push(envelope(locale, "page", "faq", {
    slices: [
      sl("faq-hero", "hero", "simple", {
        eyebrow: t(locale, "FAQ", "Perguntas frequentes"),
        title: heading(t(locale, "Good questions,\nstraight answers.", "Boas perguntas,\nrespostas diretas.")),
        body: paragraphs([t(locale, "Snack boxes, machines, and how to reach us. If yours is not here, the form is at the bottom.", "Caixas, máquinas e como falar connosco. Se a sua pergunta não está aqui, o formulário fica no fim.")]),
        primary_label: t(locale, "Contact", "Contacto"),
        primary_link: webLink(`${p.faq}#contact`),
        secondary_label: "",
        secondary_link: { link_type: "Any" },
      }),
      sl("faq-all", "faq", "plain", {
        eyebrow: t(locale, "All topics", "Todos os temas"),
        title: heading(t(locale, "Boxes, machines,\nand the rest.", "Caixas, máquinas\ne o resto.")),
        intro: paragraphs([t(locale, "Grouped so you can skip to the part you need.", "Agrupadas para ir direto ao que precisa.")]),
        items: faqGroup(["delivery", "inside", "cost", "fit", "payments", "restock", "power", "diet", "area", "fresh"]),
      }),
      sl("faq-form", "hubspot_form", "split", {
        title: heading(t(locale, "Write to\nLofty.", "Escreva à\nLofty.")),
        intro: paragraphs([
          t(locale, "Snack boxes, a machine, a brand, press, or something else. We read hello@loftymunchies.com, and WhatsApp is open on every page.", "Caixas, uma máquina, uma marca, imprensa, ou outra coisa. Lemos o hello@loftymunchies.com, e o WhatsApp está em todas as páginas."),
        ]),
        form_selector: "contact",
        portal_id: "",
        form_id: "",
        region: "eu1",
        consent_note: t(locale, "We use this only to reply. The privacy policy explains HubSpot and Cookiebot.", "Usamos isto apenas para responder. A política de privacidade explica a HubSpot e o Cookiebot."),
        fallback_text: t(locale, "The contact form opens once marketing cookies are allowed.", "O formulário de contacto abre quando autorizar cookies de marketing."),
      }),
    ],
    ...meta(
      t(locale, "FAQ and contact", "Perguntas e contacto"),
      t(locale, "Questions about Lofty snack boxes and vending machines, and a way to write to us.", "Perguntas sobre as caixas e as máquinas Lofty, e uma forma de nos escrever."),
    ),
  }));

  docs.push(envelope(locale, "page", "thank-you", {
    slices: [
      sl("thanks-hero", "hero", "simple", {
        eyebrow: t(locale, "Message received", "Mensagem recebida"),
        title: heading(t(locale, "Thank you.\nWe will reply shortly.", "Obrigado.\nRespondemos em breve.")),
        body: paragraphs([t(locale, "Your note is with Fyodor and Alex. If it is quicker, message us on WhatsApp.", "A sua mensagem ficou com o Fyodor e a Alex. Se for mais rápido, escreva-nos no WhatsApp.")]),
        primary_label: t(locale, "Back home", "Voltar ao início"),
        primary_link: webLink(p.home),
        secondary_label: t(locale, "WhatsApp", "WhatsApp"),
        secondary_link: webLink("https://wa.me/351936428283"),
      }),
      sl("thanks-cta", "cta_banner", "twoButtons", {
        title: heading(t(locale, "Meanwhile,\nhave a look around.", "Entretanto,\ndê uma volta.")),
        body: paragraphs([t(locale, "The two ways a workplace can bring Lofty in.", "As duas formas de um espaço trazer a Lofty.")]),
        cta1_label: t(locale, "Snack boxes", "Caixas de snacks"),
        cta1_link: webLink(p["snack-boxes"]),
        cta2_label: t(locale, "Vending", "Máquinas"),
        cta2_link: webLink(p.vending),
      }),
    ],
    ...meta(t(locale, "Thank you", "Obrigado"), t(locale, "We have your message.", "Recebemos a sua mensagem."), true),
  }));

  docs.push(envelope(locale, "page", "not-found", {
    slices: [
      sl("missing-hero", "hero", "simple", {
        eyebrow: t(locale, "404", "404"),
        title: heading(t(locale, "This page has\nbeen eaten.", "Esta página\nfoi petiscada.")),
        body: paragraphs([t(locale, "The link is old, or the snack is gone. The rest of the site is still here.", "O link é antigo, ou o snack já não está. O resto do site continua aqui.")]),
        primary_label: t(locale, "Back home", "Voltar ao início"),
        primary_link: webLink(p.home),
        secondary_label: t(locale, "Contact", "Contacto"),
        secondary_link: webLink(p.faq),
      }),
    ],
    ...meta(t(locale, "Page not found", "Página não encontrada"), t(locale, "This Lofty page does not exist.", "Esta página da Lofty não existe."), true),
  }));

  const legalPage = (uid: string, key: LegalKey, description: string) => {
    const pack = legal[locale][key];
    const slices = [
      sl(`${uid}-legal`, "legal_text", "default", {
        title: "",
        show_toc: true,
        body: pack.body,
      }),
    ];
    if (pack.after) {
      slices.push(sl(`${uid}-declaration`, "cookie_declaration", "default", {}));
      slices.push(sl(`${uid}-legal-rest`, "legal_text", "default", {
        title: "",
        show_toc: false,
        body: pack.after,
      }));
    }
    docs.push(envelope(locale, "legal_page", uid, {
      slices,
      ...meta(pack.title, description, true),
    }));
  };

  legalPage("terms", "terms", t(locale, "Terms and conditions for Lofty snack boxes, vending and this website.", "Termos e condições das caixas de snacks, do vending e deste site."));
  legalPage("privacy", "privacy", t(locale, "How Lofty handles personal data.", "Como a Lofty trata dados pessoais."));
  legalPage("cookies", "cookies", t(locale, "How loftymunchies.com uses cookies.", "Como o loftymunchies.com utiliza cookies."));
  legalPage("dispute-resolution", "dispute", t(locale, "Alternative dispute resolution for Lofty consumer disputes.", "Resolução alternativa de litígios de consumo da Lofty."));

  return docs;
}

const cache = new Map<Locale, Doc[]>();

export function documentsFor(locale: Locale): Doc[] {
  const hit = cache.get(locale);
  if (hit) return hit;
  const built = build(locale);
  cache.set(locale, built);
  return built;
}

export function allSeedDocuments(): Doc[] {
  return [...documentsFor("en-gb"), ...documentsFor("pt-pt")];
}

export function seedByType(locale: Locale, type: string, uid?: string | null): Doc | undefined {
  return documentsFor(locale).find((doc) => doc.type === type && (uid ? doc.uid === uid : true));
}

export function seedSingleton(locale: Locale, type: "navigation" | "footer" | "settings" | "homepage"): Doc {
  const doc = documentsFor(locale).find((item) => item.type === type);
  if (!doc) throw new Error(`Missing seed ${type}`);
  return doc;
}

export function seedBrands(locale: Locale): Doc[] {
  return documentsFor(locale).filter((doc) => doc.type === "brand");
}

export const PAGE_DOC: Record<Exclude<PageId, "home">, { type: "page" | "legal_page"; uid: string }> = {
  "snack-boxes": { type: "page", uid: "snack-boxes" },
  vending: { type: "page", uid: "vending" },
  brands: { type: "page", uid: "brands" },
  about: { type: "page", uid: "about" },
  faq: { type: "page", uid: "faq" },
  "thank-you": { type: "page", uid: "thank-you" },
  "not-found": { type: "page", uid: "not-found" },
  terms: { type: "legal_page", uid: "terms" },
  privacy: { type: "legal_page", uid: "privacy" },
  cookies: { type: "legal_page", uid: "cookies" },
  dispute: { type: "legal_page", uid: "dispute-resolution" },
};
