import type { Locale } from "@/lib/routes";

export type FormKind = "snackbox" | "vending" | "contact";
export type FieldName = "firstname" | "lastname" | "email" | "phone" | "company" | "numemployees" | "message" | "address" | "city";

// Same fields as the HubSpot forms (portal 147844553), in the same order. Names are HubSpot contact properties.
export const FIELDS: Record<FormKind, { name: FieldName; required: boolean }[]> = {
  snackbox: [
    { name: "firstname", required: true },
    { name: "lastname", required: false },
    { name: "email", required: true },
    { name: "phone", required: false },
    { name: "company", required: true },
    { name: "numemployees", required: true },
    { name: "message", required: false },
  ],
  vending: [
    { name: "firstname", required: true },
    { name: "lastname", required: false },
    { name: "email", required: true },
    { name: "phone", required: false },
    { name: "company", required: true },
    { name: "numemployees", required: true },
    { name: "message", required: false },
    { name: "address", required: true },
    { name: "city", required: true },
  ],
  contact: [
    { name: "firstname", required: true },
    { name: "email", required: true },
    { name: "message", required: true },
  ],
};

// HubSpot subscription type behind "I agree to receive other communications" (LEGAL_CONSENT.subscription_type_2177206356).
export const COMMUNICATIONS_SUBSCRIPTION_ID = 2177206356;

export const COPY: Record<
  Locale,
  {
    labels: Record<FieldName, string>;
    submit: string;
    sending: string;
    required: string;
    invalidEmail: string;
    commsIntro: string;
    comms: string;
    processIntro: string;
    process: string;
    processRequired: string;
    privacyBefore: string;
    privacyLink: string;
    privacyAfter: string;
    successTitle: string;
    success: string;
    errorTitle: string;
    error: string;
    backupIntro: string;
    privacyHref: string;
  }
> = {
  "en-gb": {
    labels: {
      firstname: "First name",
      lastname: "Last name",
      email: "Email",
      phone: "Phone number",
      company: "Company name",
      numemployees: "Number of employees",
      message: "Message",
      address: "Street address",
      city: "City",
    },
    submit: "Submit",
    sending: "Sending…",
    required: "Please fill in this field.",
    invalidEmail: "Please enter a valid email address.",
    commsIntro: "By checking the box below, you agree to receive communications from Lofty. You can unsubscribe anytime.",
    comms: "I agree to receive other communications from Lofty.",
    processIntro: "To process your request, we need your permission to store and process your personal data. Please check the box below to confirm your consent:",
    process: "I agree to allow Lofty to store and process my personal data.",
    processRequired: "Please tick this box so we can process your request.",
    privacyBefore: "We care about your privacy. Learn how we handle your data in our ",
    privacyLink: "Privacy Policy",
    privacyAfter: ".",
    successTitle: "Thank you.",
    success: "We have your request and will reply by email.",
    errorTitle: "That did not go through.",
    error: "Sorry, we could not send your request. Please try again, or email or message us on WhatsApp.",
    backupIntro: "Or reach us directly:",
    privacyHref: "/privacy",
  },
  "pt-pt": {
    labels: {
      firstname: "Nome",
      lastname: "Apelido",
      email: "Email",
      phone: "Telefone",
      company: "Empresa",
      numemployees: "Número de colaboradores",
      message: "Mensagem",
      address: "Morada",
      city: "Cidade",
    },
    submit: "Enviar",
    sending: "A enviar…",
    required: "Preencha este campo.",
    invalidEmail: "Indique um email válido.",
    commsIntro: "Ao assinalar a caixa abaixo, concorda em receber comunicações da Lofty. Pode cancelar a subscrição a qualquer momento.",
    comms: "Concordo em receber outras comunicações da Lofty.",
    processIntro: "Para processarmos o seu pedido, precisamos da sua autorização para armazenar e tratar os seus dados pessoais. Assinale a caixa abaixo para confirmar o seu consentimento:",
    process: "Concordo que a Lofty armazene e trate os meus dados pessoais.",
    processRequired: "Assinale esta caixa para podermos tratar o seu pedido.",
    privacyBefore: "A sua privacidade é importante para nós. Saiba como tratamos os seus dados na nossa ",
    privacyLink: "Política de Privacidade",
    privacyAfter: ".",
    successTitle: "Obrigado.",
    success: "Recebemos o seu pedido e respondemos por email.",
    errorTitle: "Não foi possível enviar.",
    error: "Desculpe, não conseguimos enviar o seu pedido. Tente novamente, ou escreva-nos por email ou WhatsApp.",
    backupIntro: "Ou fale connosco diretamente:",
    privacyHref: "/pt/politica-de-privacidade",
  },
};
