import type { Metadata } from "next";

export type Lang = "fr" | "en";
export const root = (lang: Lang) => (lang === "en" ? "/en" : "/");
export const prefix = (lang: Lang) => (lang === "en" ? "/en" : "");
export const cv = "/Guilhem%20Albus%20%E2%80%94%20CV.pdf";
export const origin = "https://portfolio.guilhem-albus.com";
export const gaIcon = "/icon.png?v=ga";
export const repo = "https://github.com/GuilhemAl/portfolio2k26";
export const contacts = [
  ["E-mail", "albusguilhem@gmail.com", "mailto:albusguilhem@gmail.com"],
  ["Tel.", "06 95 63 65 30", "tel:+33695636530"],
  ["LinkedIn", "Guilhem Albus", "https://www.linkedin.com/in/guilhem-albus/"],
  ["GitHub", "GuilhemAl", "https://github.com/GuilhemAl"],
] as const;
// The floating button opens a WhatsApp chat with this number, the message already written.
export const whatsapp = {
  number: "33695636530",
  message: {
    fr: "Bonjour Guilhem, je viens de votre portfolio et j'aimerais échanger avec vous.",
    en: "Hello Guilhem, I found your portfolio and would like to talk with you.",
  },
};
export const sections = {
  about: ["Profil", "Profile"],
  experience: ["Expérience", "Experience"],
  academics: ["Formation", "Education"],
  skills: ["Compétences", "Skills"],
  contact: ["Contact", "Contact"],
};
export type Section = keyof typeof sections;
export function meta(
  lang: Lang,
  name?: string,
  path = { fr: "/", en: "/en" },
  summary?: string,
): Metadata {
  const fr = lang === "fr";
  const headline = fr
    ? "Gestion de projet IT & IA"
    : "IT & AI Project Management";
  const title = name
    ? name + " — Guilhem Albus"
    : "Guilhem Albus — " + headline;
  const description =
    summary ??
    (fr
      ? "Gestion de projet IT & IA · Transformation IA chez PwC France · MS Chef de Projet IA, SKEMA"
      : "IT & AI Project Management · AI transformation at PwC France · AI Project Management Specialised Master, SKEMA");
  const images = [
    {
      url: origin + "/og-image-v2.png",
      width: 1200,
      height: 630,
      alt: "Guilhem Albus · " + headline,
    },
  ];
  return {
    metadataBase: new URL(origin),
    title,
    description,
    alternates: {
      canonical: path[lang],
      languages: { ...path, "x-default": path.fr },
    },
    openGraph: {
      title,
      description,
      url: path[lang],
      siteName: "Guilhem Albus",
      type: "website",
      locale: fr ? "fr_FR" : "en_GB",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
    icons: {
      icon: [
        { url: gaIcon, type: "image/png", sizes: "192x192" },
        {
          url: "/favicon.ico?v=ga",
          type: "image/x-icon",
          sizes: "16x16 32x32 48x48 64x64",
        },
      ],
      apple: { url: "/apple-icon.png?v=ga", sizes: "180x180" },
    },
  };
}
