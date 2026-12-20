import { notFound } from "next/navigation";
import { BackgroundDetails, sectionIntro } from "./BackgroundDetails";
import { sections, meta, root, type Section, type Lang } from "@/lib/site";
import { Action } from "./Marks";
export const allSections = () =>
  Object.keys(sections).map((section) => ({ section }));
export type DetailProps = { params: Promise<{ section: string }> };
function parse(value: string): Section {
  if (!Object.hasOwn(sections, value)) notFound();
  return value as Section;
}
// Each page gets its own search snippet, taken from what the page says.
const summaries: Partial<Record<Section, Record<Lang, string>>> = {
  about: {
    fr: "Mon parcours, de l’IUT Informatique à la transformation IA chez PwC France : développeur back-end puis chef de projet au Groupe Charles André, mémoire à l’IAE Montpellier.",
    en: "My path from computer science at an IUT to AI transformation at PwC France: back-end developer, then project manager at Groupe Charles André, dissertation at IAE Montpellier.",
  },
  contact: {
    fr: "Ouvert aux échanges sur la gestion de projet IT et IA. CV à télécharger, e-mail, téléphone, LinkedIn et GitHub.",
    en: "I’m happy to talk about IT and AI project management. Download my CV or reach me by email, phone, LinkedIn or GitHub.",
  },
};
export async function sectionMeta(lang: Lang, { params }: DetailProps) {
  const value = parse((await params).section);
  return meta(
    lang,
    sections[value][lang === "fr" ? 0 : 1],
    { fr: "/" + value, en: "/en/" + value },
    summaries[value]?.[lang] ??
      sectionIntro(value as Exclude<Section, "about" | "contact">, lang),
  );
}
export async function More({ params, lang }: DetailProps & { lang: Lang }) {
  const section = parse((await params).section);
  const fr = lang === "fr";
  return section === "contact" ? (
    <main className="contactIntro light" id="main">
      <h1>
        Guilhem <em>Albus</em>
      </h1>
      <Action href={root(lang) + "#projets"}>
        {fr ? "Explorer mes projets" : "Explore my projects"}
      </Action>
    </main>
  ) : (
    <BackgroundDetails section={section} lang={lang} />
  );
}
