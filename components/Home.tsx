import Image from "next/image";
import { prefix, type Lang } from "@/lib/site";
import { Action, Arrow, Star, Globe } from "./Marks";
import { FibreBundle } from "./FibreBundle";
import { HeroLight } from "./HeroLight";
import { ProfileThread } from "./ProfileThread";
import { SelectedProjects } from "./SelectedProjects";

const chapters = ["accueil", "profil", "parcours", "projets", "contact"];
function ChapterNav({ index, lang }: { index: number; lang: Lang }) {
  const en = lang === "en";
  return (
    <div className="progress">
      <div className="index">
        <b>0{index}</b>
        <div>
          {chapters.slice(0, 4).map((id, i) => (
            <i key={id} className={index === i + 1 ? "sel" : ""} />
          ))}
        </div>
        04
      </div>
      <a href={"#" + chapters[index]} className="scroll">
        {index === 4 ? "Contact" : en ? "Scroll" : "Défiler"}{" "}
        <Arrow angle={90} size={16} />
      </a>
      <div className="geo">
        <Globe />
        Île-de-France
      </div>
    </div>
  );
}
function Role({ lang }: { lang: Lang }) {
  return (
    <div className="tag">
      <Star />
      {lang === "fr"
        ? "Gestion de projet IT & IA"
        : "IT & AI project management"}
    </div>
  );
}
export function Home({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const path = prefix(lang);
  const jobs = fr
    ? [
        [
          "2023 — 2024",
          "Développer",
          "Groupe Charles André",
          "Développeur back-end",
          "J’ai automatisé un export XML sur une plateforme de suivi logistique en temps réel.",
        ],
        [
          "2024 — 2026",
          "Piloter",
          "Groupe Charles André",
          "Chef de projet · Scrum Master & Business Analyst",
          "Sur cette même plateforme, j’ai rédigé 14 spécifications et suivi les engagements de livraison.",
        ],
        [
          "Depuis nov. 2026",
          "Transmettre",
          "PwC France",
          "Alternance en transformation IA",
          "Je crée des formations à l’IA générative et j’anime des ateliers avec l’appui de mon tuteur.",
        ],
      ]
    : [
        [
          "2023 — 2024",
          "Develop",
          "Groupe Charles André",
          "Back-end developer",
          "I automated an XML export on a real-time logistics tracking platform.",
        ],
        [
          "2024 — 2026",
          "Manage",
          "Groupe Charles André",
          "Project manager · Scrum Master & Business Analyst",
          "On the same platform, I wrote 14 specifications and tracked delivery commitments.",
        ],
        [
          "Since Nov. 2026",
          "Teach",
          "PwC France",
          "AI transformation apprenticeship",
          "I create generative AI courses and run workshops with support from my supervisor.",
        ],
      ];
  return (
    <main className="home" id="main">
      <section id="accueil" className="hero chapter dark" data-chapter="">
        <div className="portrait">
          <Image
            alt="Guilhem Albus"
            src="/images/refraction.webp"
            fill
            unoptimized
            preload
          />
          <HeroLight />
        </div>
        <div className="identity">
          <Role lang={lang} />
          <h1>
            <span>Guilhem</span> <em>Albus</em>
          </h1>
        </div>
        <div className="message">
          <p>
            {fr ? (
              <>
                En alternance chez <strong>PwC France</strong>, j’aide les
                équipes
                <br /> à utiliser l’IA générative dans leur travail.
              </>
            ) : (
              <>
                As an apprentice at <strong>PwC France</strong>, I help teams
                <br /> use generative AI in their daily work.
              </>
            )}
          </p>
          <Action href="#projets">
            {fr ? "Explorer mes projets" : "Explore my projects"}
          </Action>
        </div>
        <ChapterNav index={1} lang={lang} />
      </section>
      <section id="profil" className="profile chapter light" data-chapter="">
        <ProfileThread />
        <figure>
          <Image
            src="/images/portrait-veste.webp"
            width={960}
            height={1200}
            alt={
              fr
                ? "Portrait de face, en veste bleu marine sur un t-shirt noir."
                : "Front-facing portrait, wearing a navy blazer over a black T-shirt."
            }
            unoptimized
          />
          <figcaption>Guilhem Albus</figcaption>
        </figure>
        <article>
          <Role lang={lang} />
          <h2>
            {fr ? (
              <>
                À mon tour
                <br /> de <em>transmettre.</em>
              </>
            ) : (
              <>
                My turn to
                <br /> <em>pass it on.</em>
              </>
            )}
          </h2>
          <p>
            {fr
              ? "Mon grand-père m’a fait découvrir l’informatique quand j’étais enfant. Aujourd’hui, c’est moi qui accompagne des équipes dans leurs premiers usages de l’IA générative."
              : "My grandfather introduced me to computers as a child. Today, I’m the one guiding teams as they start using generative AI."}
          </p>
          <p>
            {fr
              ? "Chez PwC France, je conçois des formations en ligne et des tutoriels vidéo. Avec l’appui de mon tuteur, j’anime des ateliers sur des cas choisis par les participants."
              : "At PwC France, I design online courses and video tutorials. With support from my supervisor, I run workshops on use cases chosen by the participants."}
          </p>
          <p>
            {fr
              ? "Après mon master CMSI obtenu à l’IAE Montpellier en 2026, j’ai rejoint le Mastère Spécialisé® Chef de Projet Intelligence Artificielle à SKEMA."
              : "After earning my CMSI master’s degree at IAE Montpellier in 2026, I joined SKEMA’s Specialised Master’s programme in AI Project Management."}
          </p>
          <div className="actions">
            <Action href="#parcours" angle={90}>
              {fr ? "Mon parcours" : "My experience"}
            </Action>
            <a className="more" href={path + "/about"}>
              {fr ? "Mon histoire" : "My story"} <Arrow angle={-45} size={16} />
            </a>
          </div>
        </article>
        <ChapterNav lang={lang} index={2} />
      </section>
      {/* The wrappers give the two pinned chapters room to be scrolled through. */}
      <div className="journeyPin">
        <section id="parcours" className="journey chapter dark" data-chapter="">
          <div className="journeyTop">
            <h2>
              {fr ? (
                <>
                  Du code <em>à l’usage.</em>
                </>
              ) : (
                <>
                  From code <em>to practice.</em>
                </>
              )}
            </h2>
            <span>
              2023 <Arrow /> {fr ? "Aujourd’hui" : "Today"}
            </span>
          </div>
          <div className="filaments">
            <Image fill unoptimized alt="" src="/images/fibres.webp" />
            <FibreBundle />
          </div>
          <div className="steps">
            {jobs.map(([date, title, employer, role, copy]) => (
              <article key={date}>
                <div className="when">{date}</div>
                <h3>{title}</h3>
                <div className="org">{employer}</div>
                <div className="job">{role}</div>
                <p>{copy}</p>
              </article>
            ))}
          </div>
          <nav
            className="further"
            aria-label={fr ? "Parcours en détail" : "Experience in detail"}
          >
            {[
              ["experience", fr ? "Expérience" : "Work experience"],
              ["academics", fr ? "Formation" : "Education"],
              ["skills", fr ? "Compétences" : "Skills"],
            ].map(([id, t]) => (
              <a key={id} className="more" href={path + "/" + id}>
                {t} <Arrow angle={-45} size={16} />
              </a>
            ))}
          </nav>
          <ChapterNav index={3} lang={lang} />
        </section>
      </div>
      <div className="workPin">
        <section id="projets" className="work chapter dark" data-chapter="">
          <SelectedProjects lang={lang} />
          <ChapterNav index={4} lang={lang} />
        </section>
      </div>
    </main>
  );
}
