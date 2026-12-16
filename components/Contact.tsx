import { contacts, cv, prefix, root, sections, type Lang } from "@/lib/site";
import { Arrow, Mark } from "./Marks";
export function Contact({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  return (
    <footer id="contact" className="end dark" data-chapter="">
      <div className="endBody">
        <div>
          <h2>
            {fr ? "On en" : "Get in"} <em>{fr ? "parle ?" : "touch."}</em>
          </h2>
          <p>
            {fr
              ? "Ouvert aux échanges sur la gestion de projet IT et IA."
              : "I’m happy to talk about IT and AI project management."}
          </p>
          <a href={cv} download className="download">
            {fr ? "Télécharger le CV" : "Download CV (FR)"}{" "}
            <Arrow angle={90} size={18} />
          </a>
        </div>
        <div className="address">
          {contacts.map(([label, value, url]) => (
            <a
              href={url}
              key={url}
              target={url.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
            >
              <small>{label}</small>
              {value}
              <Arrow angle={-45} />
            </a>
          ))}
        </div>
      </div>
      <div className="endNav">
        <Mark />
        <nav aria-label={fr ? "En détail" : "More information"}>
          {Object.entries(sections)
            .filter(([id]) => id !== "contact")
            .map(([id, t]) => (
              <a key={id} href={prefix(lang) + "/" + id}>
                {t[fr ? 0 : 1]}
              </a>
            ))}
        </nav>
        <a href={root(lang)}>
          {fr ? "Retour à l’accueil" : "Back home"}
          <Arrow angle={-90} size={18} />
        </a>
      </div>
    </footer>
  );
}
