import Image from "next/image";
import Link from "next/link";
import styles from "./BackgroundDetails.module.css";

type Language = "fr" | "en";
type Section = "about" | "experience" | "academics" | "skills";
type Localized = { fr: string; en: string };

type Item = {
  label: Localized;
  title: Localized;
  context?: Localized;
  description: Localized;
  work?: { title: Localized; description: Localized }[];
};

const phrase = (fr: string, en: string): Localized => ({ fr, en });

const details = {
  about: {
    name: phrase("Profil", "Profile"),
    title: phrase("Pourquoi j’aime", "Why I like"),
    accent: phrase("transmettre.", "helping people learn."),
    intro: phrase(
      "Mon grand-père m’a fait découvrir l’informatique quand j’étais enfant. De cette découverte est née mon envie d’en faire mon métier.",
      "My grandfather introduced me to computing when I was a child. That’s where my interest in working in tech began.",
    ),
    story: [
      phrase(
        "Après une première année en IUT Informatique, j’ai choisi un bachelor en développement web pour passer davantage de temps à construire des projets. En dernière année, j’ai rejoint le Groupe Charles André en alternance comme développeur back-end.",
        "After a first year studying computer science at an IUT, I chose a degree in web development so I could spend more time building projects. In my final year, I joined Groupe Charles André as a back-end developer on an apprenticeship.",
      ),
      phrase(
        "En devenant chef de projet sur la même plateforme, j’ai appris à traduire les besoins métier en règles que les développeurs pouvaient mettre en œuvre. Mon mémoire à l’IAE Montpellier m’a permis d’observer ce qui se passe entre l’introduction d’une méthode et son usage dans une équipe.",
        "I moved into project management on the same platform and learned to turn business needs into rules developers could implement. My dissertation at IAE Montpellier gave me a chance to study what happens between introducing a way of working and a team putting it into practice.",
      ),
      phrase(
        "Je retrouve cette question chez PwC France. Je prépare des tutoriels et, avec l’appui de mon tuteur, j’anime des ateliers où les participants essaient les outils d’IA sur des situations qu’ils rencontrent au travail.",
        "I’ve come back to that question at PwC France. I prepare tutorials and, with support from my supervisor, run workshops where participants try AI tools on tasks they encounter at work.",
      ),
    ],
  },
  experience: {
    name: phrase("Expérience", "Experience"),
    title: phrase("Mon", "My"),
    accent: phrase("expérience.", "experience."),
    intro: phrase(
      "J’ai travaillé trois ans sur une plateforme de suivi logistique au Groupe Charles André. Depuis novembre 2026, j’accompagne l’adoption de l’IA générative chez PwC France.",
      "I spent three years working on a logistics tracking platform at Groupe Charles André. Since November 2026, I’ve been helping teams adopt generative AI at PwC France.",
    ),
  },
  academics: {
    name: phrase("Formation", "Education"),
    title: phrase("Ma", "My"),
    accent: phrase("formation.", "education."),
    intro: phrase(
      "J’ai commencé par le développement web, puis étudié le management des systèmes d’information. À SKEMA, je me spécialise aujourd’hui dans la gestion de projet IA.",
      "I started in web development before studying information systems management. I’m now specialising in AI project management at SKEMA.",
    ),
  },
  skills: {
    name: phrase("Compétences", "Skills"),
    title: phrase("Mes", "My"),
    accent: phrase("compétences.", "skills."),
    intro: phrase(
      "Je m’appuie sur ma pratique du développement pour cadrer un projet. Mon travail actuel y ajoute la conception de formations et l’animation d’ateliers sur l’IA.",
      "I draw on my development experience when defining a project. My current work adds designing training and running AI workshops.",
    ),
  },
};

const experience: Item[] = [
  {
    label: phrase("Depuis novembre 2026", "Since November 2026"),
    title: phrase("PwC France", "PwC France"),
    context: phrase(
      "Alternance en transformation IA",
      "AI transformation apprenticeship",
    ),
    description: phrase(
      "J’aide les équipes à utiliser l’IA générative dans des situations de travail qu’elles rencontrent au quotidien.",
      "I help teams use generative AI in situations they encounter in their day-to-day work.",
    ),
    work: [
      {
        title: phrase(
          "Formations en ligne et tutoriels",
          "E-learning and tutorials",
        ),
        description: phrase(
          "Je conçois et publie des modules HTML au format SCORM. Je monte et sous-titre des enregistrements d’écran pour les intégrer aux formations.",
          "I design and publish HTML learning modules packaged as SCORM courses. I edit and caption screen recordings for use in the modules.",
        ),
      },
      {
        title: phrase("Ateliers pratiques", "Hands-on workshops"),
        description: phrase(
          "J’anime des ateliers avec l’appui de mon tuteur. Les participants viennent avec leurs cas d’usage et essaient d’y répondre avec les outils d’IA.",
          "With support from my supervisor, I run workshops where participants bring a task from their own work and try to solve it using AI tools.",
        ),
      },
      {
        title: phrase("Supports de questions-réponses", "Q&A materials"),
        description: phrase(
          "J’ai préparé les supports de présentation d’une première session consacrée aux nouveautés des outils d’IA.",
          "I prepared the presentation materials for an initial Q&A session on updates to AI tools.",
        ),
      },
    ],
  },
  {
    label: phrase("2024–2026", "2024–2026"),
    title: phrase("Groupe Charles André", "Groupe Charles André"),
    context: phrase(
      "Chef de projet · Scrum Master et Business Analyst",
      "Project manager · Scrum Master and business analyst",
    ),
    description: phrase(
      "Le Product Owner portait les besoins métier de la plateforme de suivi logistique. Je les précisais avec lui pour que les développeurs puissent les mettre en œuvre, tout en animant les rituels Scrum de l’équipe.",
      "The product owner represented the business needs for the tracking platform. I worked with them to clarify requirements for the developers and facilitated the team’s Scrum events.",
    ),
    work: [
      {
        title: phrase(
          "Spécifications et recette",
          "Specifications and acceptance testing",
        ),
        description: phrase(
          "J’ai rédigé 14 spécifications technico-fonctionnelles pour des API et intégrations. J’y décrivais le périmètre, les règles, les cas limites et les erreurs. Je les déclinais en critères d’acceptation dans Azure DevOps, puis je vérifiais le résultat lors de la recette fonctionnelle.",
          "I wrote 14 functional and technical specifications for APIs and integrations, covering scope, rules, edge cases and errors. I turned them into acceptance criteria in Azure DevOps and checked the results through functional testing.",
        ),
      },
      {
        title: phrase(
          "Suivi des engagements de livraison",
          "Tracking release commitments",
        ),
        description: phrase(
          "J’ai revu les supports de sprint pour distinguer la revue de la planification et faire apparaître l’objectif de version. Les dates de mise en production annoncées sont ainsi devenues traçables d’une revue à l’autre.",
          "I revised the sprint materials to separate reviews from planning and make the release objective explicit. The announced production dates became traceable from one review to the next.",
        ),
      },
    ],
  },
  {
    label: phrase("2023–2024", "2023–2024"),
    title: phrase("Groupe Charles André", "Groupe Charles André"),
    context: phrase("Développeur back-end", "Back-end developer"),
    description: phrase(
      "Sur cette même plateforme, j’ai développé en Java avec Quarkus un composant qui génère et dépose des fichiers XML contenant les données de suivi. J’ai ajouté des contrôles et des journaux pour diagnostiquer les erreurs. Le composant a automatisé cet export en production.",
      "On the same platform, I used Java and Quarkus to build a component that generates and delivers XML files containing tracking data. I added validation and logs to diagnose errors. The component automated the export in production.",
    ),
  },
];

const academics: Item[] = [
  {
    label: phrase("Depuis 2026 · En cours", "Since 2026 · In progress"),
    title: phrase(
      "Mastère Spécialisé® Chef de Projet Intelligence Artificielle",
      "Specialised Master’s in AI Project Management",
    ),
    context: phrase(
      "SKEMA Business School · Campus Grand Paris",
      "SKEMA Business School · Greater Paris campus",
    ),
    description: phrase(
      "J’étudie le cadrage de cas d’usage et la gouvernance des projets d’IA. Je poursuis ce cursus en alternance chez PwC France.",
      "I study how to define use cases and govern AI projects. I’m completing the programme alongside my apprenticeship at PwC France.",
    ),
  },
  {
    label: phrase("2024–2026 · Diplômé", "2024–2026 · Completed"),
    title: phrase(
      "Master Management des Systèmes d’Information",
      "Master’s in Information Systems Management",
    ),
    context: phrase(
      "IAE Montpellier · Parcours Consulting et Management des Systèmes d’Information (CMSI)",
      "IAE Montpellier · Information Systems Consulting and Management pathway (CMSI)",
    ),
    description: phrase(
      "Mon mémoire, « De la prescription à l’usage », étudie l’appropriation des rituels agiles et la manière dont ils rendent les engagements de livraison traçables.",
      "My dissertation, “From prescription to practice”, studies how teams adopt agile routines and how those routines make release commitments traceable.",
    ),
  },
  {
    label: phrase("2021–2024 · Diplômé", "2021–2024 · Completed"),
    title: phrase("Bachelor Développeur Web", "Bachelor’s in Web Development"),
    context: phrase(
      "My Digital School · Spécialisation back-end",
      "My Digital School · Back-end specialisation",
    ),
    description: phrase(
      "J’ai consolidé mes bases en développement web et en bases de données. J’ai effectué ma dernière année en alternance comme développeur back-end.",
      "I built up my skills in web development and databases. I spent my final year on an apprenticeship as a back-end developer.",
    ),
  },
  {
    label: phrase("2020–2021 · Première année", "2020–2021 · First year"),
    title: phrase("IUT Informatique", "Computer Science at an IUT"),
    description: phrase(
      "J’y ai découvert les fondamentaux de l’informatique avant de m’orienter vers un cursus centré sur le développement web.",
      "I studied the fundamentals of computing before moving to a programme focused on web development.",
    ),
  },
];

const skills: Item[] = [
  {
    label: phrase("Transmission", "Training"),
    title: phrase("Accompagner l’adoption de l’IA", "Supporting AI adoption"),
    description: phrase(
      "Je conçois des formations en ligne en HTML et SCORM, je monte et sous-titre des tutoriels et j’anime des ateliers sur les usages de l’IA générative. À SKEMA, j’étudie le cadrage de cas d’usage et la gouvernance de projets IA.",
      "I design e-learning modules in HTML and SCORM, edit and caption tutorials, and run workshops on generative AI use. At SKEMA, I study how to define AI use cases and govern AI projects.",
    ),
  },
  {
    label: phrase("Pilotage", "Project management"),
    title: phrase(
      "Préciser un besoin et suivre sa réalisation",
      "Defining requirements and tracking delivery",
    ),
    description: phrase(
      "Chez Groupe Charles André, j’ai traduit des besoins métier en spécifications, en user stories et en critères d’acceptation dans Azure DevOps. J’ai effectué la recette fonctionnelle et animé les rituels Scrum de l’équipe.",
      "At Groupe Charles André, I translated business needs into specifications, user stories and acceptance criteria in Azure DevOps. I carried out functional testing and facilitated the team’s Scrum events.",
    ),
  },
  {
    label: phrase("Développement", "Development"),
    title: phrase(
      "Développer et vérifier un flux de données",
      "Building and checking a data flow",
    ),
    description: phrase(
      "J’ai développé un export XML automatisé en Java avec Quarkus. J’ai aussi utilisé SQL sur des bases Oracle et PostgreSQL pendant trois ans.",
      "I built an automated XML export in Java with Quarkus. I also used SQL with Oracle and PostgreSQL databases for three years.",
    ),
  },
  {
    label: phrase("Langues", "Languages"),
    title: phrase("Anglais B2", "English B2"),
    description: phrase(
      "Niveau B2 du Cadre européen commun de référence pour les langues.",
      "B2 on the Common European Framework of Reference for Languages.",
    ),
  },
];

const entries = { experience, academics, skills };

// The visible introduction of a page, reused as its search snippet.
export const sectionIntro = (section: Section, lang: Language) =>
  details[section].intro[lang];

export function BackgroundDetails({
  section,
  lang,
}: {
  section: Section;
  lang: Language;
}) {
  const page = details[section];
  const base = lang === "en" ? "/en" : "";

  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <Link
          className={styles.back}
          href={`${base || "/"}#${section === "about" ? "profil" : "parcours"}`}
        >
          <span aria-hidden="true">←</span>
          {section === "about"
            ? phrase("Retour à mon profil", "Back to my profile")[lang]
            : phrase("Retour au parcours", "Back to my career journey")[lang]}
        </Link>

        {section === "about" ? (
          <div className={styles.profile}>
            <figure className={styles.portrait}>
              <Image
                src="/images/guilhem.webp"
                alt="Guilhem Albus"
                width={1086}
                height={1448}
                sizes="(max-width: 700px) min(100vw, 360px), 37vw"
                priority
              />
            </figure>
            <div className={styles.story}>
              <h1 className={styles.title}>
                {page.title[lang]} <em>{page.accent[lang]}</em>
              </h1>
              <p className={styles.intro}>{page.intro[lang]}</p>
              {details.about.story.map((paragraph) => (
                <p key={paragraph.fr}>{paragraph[lang]}</p>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className={styles.heading}>
              <h1 className={styles.title}>
                {page.title[lang]} <em>{page.accent[lang]}</em>
              </h1>
              <p className={styles.intro}>{page.intro[lang]}</p>
            </div>
            <ol className={styles.entries} role="list">
              {entries[section].map((item) => (
                <li className={styles.entry} key={item.label.fr}>
                  <p className={styles.label}>{item.label[lang]}</p>
                  <div className={styles.item}>
                    <h2>{item.title[lang]}</h2>
                    {item.context && (
                      <p className={styles.context}>{item.context[lang]}</p>
                    )}
                    <p className={styles.description}>
                      {item.description[lang]}
                    </p>
                    {item.work && (
                      <div className={styles.work}>
                        {item.work.map((example) => (
                          <div key={example.title.fr}>
                            <h3>{example.title[lang]}</h3>
                            <p>{example.description[lang]}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}

        <nav
          className={styles.related}
          aria-label={
            phrase("Explorer mon parcours", "Explore my background")[lang]
          }
        >
          {(Object.keys(details) as Section[])
            .filter((name) => name !== section)
            .map((name) => (
              <Link href={`${base}/${name}`} key={name}>
                {details[name].name[lang]} <span aria-hidden="true">↗</span>
              </Link>
            ))}
        </nav>
      </div>
    </main>
  );
}
