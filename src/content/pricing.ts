import type { Locale } from "@/lib/routes";

export const PRICING_PATH: Record<Locale, string> = { "en-gb": "/pricing", "pt-pt": "/pt/precos" };

type Section = { heading: string; body: string[]; cta: { label: string; href: string } };

export type PricingContent = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  sections: Section[];
  closing: { heading: string; body: string; contactLabel: string };
};

export const PRICING: Record<Locale, PricingContent> = {
  "en-gb": {
    metaTitle: "Pricing | Lofty snack boxes and vending, tailored quotes",
    metaDescription: "Lofty prices every snack box plan and vending machine as a tailored quote for your team and your space. No installation fee. Ask for yours.",
    eyebrow: "Pricing",
    title: "Tailored quotes, not a price list.",
    intro: "Every workplace is different, so Lofty doesn't publish a price list. Each snack box plan and each vending machine is a tailored quote, built around your team and your space.",
    sections: [
      {
        heading: "Snack boxes",
        body: [
          "Weekly or bi-weekly boxes of dry, healthy snacks from 25+ Portuguese makers, delivered to your Lisbon office on Mondays.",
          "Your quote reflects the size of your team, how often you want deliveries and the snacks your people like.",
        ],
        cta: { label: "Get a snack box quote", href: "/snack-boxes#quote" },
      },
      {
        heading: "Vending machines",
        body: [
          "Lofty installs, restocks and services the machine, and monitors it remotely. There is no installation fee, and the machines take card payments only.",
          "Your quote depends on your space and how many people pass through it.",
        ],
        cta: { label: "Get a vending quote", href: "/vending#quote" },
      },
    ],
    closing: {
      heading: "Not sure which one fits?",
      body: "Tell us about your workplace and we'll suggest the right option and send a tailored quote.",
      contactLabel: "Questions? See the FAQ",
    },
  },
  "pt-pt": {
    metaTitle: "Preços | Lofty, caixas de snacks e vending, orçamento à medida",
    metaDescription: "A Lofty define o preço de cada plano de caixas de snacks e de cada máquina de vending com um orçamento à medida da sua equipa e do seu espaço.",
    eyebrow: "Preços",
    title: "Orçamentos à medida, não uma tabela de preços.",
    intro: "Cada local de trabalho é diferente, por isso a Lofty não publica uma tabela de preços. Cada plano de caixas de snacks e cada máquina de vending tem um orçamento à medida da sua equipa e do seu espaço.",
    sections: [
      {
        heading: "Caixas de snacks",
        body: [
          "Caixas semanais ou quinzenais de snacks secos e saudáveis de mais de 25 marcas portuguesas, entregues no seu escritório em Lisboa às segundas-feiras.",
          "O seu orçamento tem em conta a dimensão da equipa, a frequência das entregas e os snacks de que a sua equipa gosta.",
        ],
        cta: { label: "Pedir orçamento de caixas", href: "/pt/caixas-de-snacks#quote" },
      },
      {
        heading: "Máquinas de vending",
        body: [
          "A Lofty instala, repõe e faz a manutenção da máquina, e monitoriza-a à distância. Não há custos de instalação e as máquinas aceitam apenas pagamento por cartão.",
          "O seu orçamento depende do seu espaço e do número de pessoas que passam por lá.",
        ],
        cta: { label: "Pedir orçamento de vending", href: "/pt/maquinas-de-vending#quote" },
      },
    ],
    closing: {
      heading: "Não sabe qual escolher?",
      body: "Conte-nos como é o seu local de trabalho e sugerimos a melhor opção, com um orçamento à medida.",
      contactLabel: "Dúvidas? Veja as perguntas frequentes",
    },
  },
};

export function pricingMarkdown(locale: Locale, site: string): string {
  const c = PRICING[locale];
  const other = locale === "en-gb" ? "pt-pt" : "en-gb";
  const faq = locale === "en-gb" ? "/faq" : "/pt/faq";
  const lines = [
    "---",
    `title: ${JSON.stringify(c.metaTitle)}`,
    `description: ${JSON.stringify(c.metaDescription)}`,
    `url: ${site}${PRICING_PATH[locale]}`,
    `language: ${locale === "pt-pt" ? "pt-PT" : "en-GB"}`,
    `alternate: ${site}${PRICING_PATH[other]}`,
    "---",
    "",
    `# ${c.title}`,
    "",
    c.intro,
    "",
  ];
  for (const s of c.sections) {
    lines.push(`## ${s.heading}`, "", ...s.body.flatMap((p) => [p, ""]), `[${s.cta.label}](${site}${s.cta.href})`, "");
  }
  lines.push(`## ${c.closing.heading}`, "", c.closing.body, "", `[${c.closing.contactLabel}](${site}${faq})`, "");
  return lines.join("\n");
}
