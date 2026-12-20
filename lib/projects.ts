import type { Lang } from "./site";

export const projects = [
  {
    slug: "memoire",
    image: "memoire",
    fr: {
      name: ["De la prescription", "à l’usage"],
      category: "Mémoire de master",
      meta: "Master CMSI · 2026",
      lead: "Que devient une méthode de travail entre le moment où on la demande et celui où elle est vraiment appliquée ?",
      text: [
        "Pour mon mémoire à l’IAE Montpellier, j’ai étudié un projet IT que j’ai piloté en alternance, à partir de documents de suivi et d’entretiens avec des responsables.",
        "Formaliser les rituels agiles ne suffit pas à les faire vivre. L’équipe a besoin de temps pour se les approprier, d’outils pour se coordonner et de disponibilité. Les engagements de livraison sont devenus traçables. L’étude ne permet pas de conclure à une réduction des délais.",
      ],
    },
    en: {
      name: ["From prescription", "to practice"],
      category: "Master’s thesis",
      meta: "CMSI Master’s degree · 2026",
      lead: "What happens to a way of working between the moment it is prescribed and the moment it is put into practice?",
      text: [
        "For my thesis at IAE Montpellier, I studied an IT project I managed as an apprentice. I reviewed project records and interviewed managers.",
        "Formalising agile rituals is only the first step. Teams need time to adopt them, tools to coordinate their work and capacity to put them into practice. Delivery commitments became traceable. The study could not establish a reduction in lead times.",
      ],
    },
  },
  {
    slug: "tutoriel",
    image: "fibres",
    fr: {
      name: ["Du screencast", "au tutoriel"],
      category: "Outil de formation",
      meta: "Vidéo · Sous-titrage",
      lead: "Comment transformer une démonstration à l’écran en un tutoriel que l’on peut suivre sans le son ?",
      text: [
        "J’ai conçu et développé un outil qui prend un enregistrement d’écran et le transforme en tutoriel vidéo sous-titré.",
        "Je l’ai utilisé pour produire des vidéos de formation intégrées à des modules en ligne. Les sous-titres permettent de suivre le déroulé de la démonstration à son propre rythme.",
      ],
    },
    en: {
      name: ["From screencast", "to tutorial"],
      category: "Learning tool",
      meta: "Video · Subtitles",
      lead: "How can a screen demonstration become a tutorial people can follow without sound?",
      text: [
        "I designed and built a tool that turns a screen recording into a subtitled video tutorial.",
        "I used it to create training videos for online courses. The captions help viewers follow each step of the demonstration at their own pace.",
      ],
    },
  },
  {
    slug: "portfolio",
    image: "prisme",
    fr: {
      name: ["Portfolio", "personnel"],
      category: "Conception web",
      meta: "Next.js · Vercel",
      lead: "Comment présenter un parcours qui commence dans le code et se poursuit auprès des utilisateurs ?",
      text: [
        "J’ai choisi le verre et la lumière pour relier ces deux facettes de mon travail. Le faisceau traverse le portrait, suit les étapes de mon parcours et se retrouve sur la couverture imaginée pour le mémoire.",
        "J’ai construit le site en français et en anglais avec Next.js. Les effets lumineux sont calculés dans le navigateur. Les contenus restent accessibles quand les animations sont désactivées.",
      ],
    },
    en: {
      name: ["Personal", "portfolio"],
      category: "Web design",
      meta: "Next.js · Vercel",
      lead: "How do you show a career that started in code and grew into working directly with users?",
      text: [
        "I chose glass and light to connect these two sides of my work. A beam runs along the portrait, follows my career and reappears on the cover concept for my thesis.",
        "I built the site in French and English with Next.js. The browser renders the light effects, and all content stays accessible when motion is turned off.",
      ],
    },
  },
] as const;
/** The home page shows the first two projects, then the independent practice. */
export const selected = [projects[0], projects[1]] as const;
export const venture = {
  image: "entreprise",
  href: "https://guilhem-albus.com",
  fr: {
    name: ["Des sites", "qui travaillent"],
    category: "Activité indépendante · Janvier 2027",
    lead: "En parallèle de mon parcours, je lance mon activité : je conçois des sites et des outils web pour les indépendants et les petites entreprises.",
  },
  en: {
    name: ["Websites", "that work"],
    category: "Independent practice · January 2027",
    lead: "Alongside my career, I am starting my own practice: I design websites and web tools for freelancers and small businesses.",
  },
} as const;
export const projectHref = (lang: Lang, slug: string) =>
  (lang === "fr" ? "/projets/" : "/en/projects/") + slug;
