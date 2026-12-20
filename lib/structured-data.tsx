import { contacts, origin, type Lang } from "./site";

// One identifier for Guilhem on both of his sites: the business site
// (guilhem-albus.com) names the same @id as its founder, so search engines and
// AI assistants can tell the two sites describe the same person.
// Every fact below is visible on the portfolio. Add nothing that is not.
export const personId = origin + "/#person";

const contact = (label: string) =>
  contacts.find(([name]) => name === label) ?? ["", "", ""];
const link = (label: string) => contact(label)[2];

export function profileGraph(lang: Lang) {
  const fr = lang === "fr";
  const page = origin + (fr ? "/" : "/en");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": origin + "/#website",
        url: origin + "/",
        name: "Guilhem Albus",
        inLanguage: ["fr-FR", "en-GB"],
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": page + "#page",
        url: page,
        name: fr
          ? "Guilhem Albus — Gestion de projet IT & IA"
          : "Guilhem Albus — IT & AI Project Management",
        inLanguage: fr ? "fr-FR" : "en-GB",
        isPartOf: { "@id": origin + "/#website" },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: "Guilhem Albus",
        givenName: "Guilhem",
        familyName: "Albus",
        url: origin + "/",
        image: origin + "/images/portrait-veste.webp",
        jobTitle: fr
          ? "Alternant en transformation IA"
          : "AI transformation apprentice",
        description: fr
          ? "Gestion de projet IT et IA. En alternance chez PwC France, il aide les équipes à utiliser l’IA générative dans leur travail."
          : "IT and AI project management. As an apprentice at PwC France, he helps teams use generative AI in their daily work.",
        worksFor: { "@type": "Organization", name: "PwC France" },
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: "SKEMA Business School",
        },
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "IAE Montpellier" },
          { "@type": "EducationalOrganization", name: "My Digital School" },
        ],
        knowsAbout: fr
          ? [
              "Gestion de projet IT",
              "Gestion de projet IA",
              "IA générative",
              "Scrum",
              "Business analysis",
              "Spécifications fonctionnelles",
              "Recette fonctionnelle",
              "Azure DevOps",
              "Formation en ligne (SCORM)",
              "Java",
              "Quarkus",
              "SQL",
            ]
          : [
              "IT project management",
              "AI project management",
              "Generative AI",
              "Scrum",
              "Business analysis",
              "Functional specifications",
              "User acceptance testing",
              "Azure DevOps",
              "E-learning (SCORM)",
              "Java",
              "Quarkus",
              "SQL",
            ],
        knowsLanguage: ["fr", "en"],
        homeLocation: { "@type": "Place", name: "Île-de-France" },
        email: contact("E-mail")[1],
        telephone: link("Tel.").replace("tel:", ""),
        sameAs: [link("LinkedIn"), link("GitHub")],
      },
    ],
  };
}

// `<` is escaped so the data can never close the script tag that holds it.
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
