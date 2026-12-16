import { notFound } from "next/navigation";
import { BackgroundDetails } from "./BackgroundDetails";
import { sections, meta, root, type Section, type Lang } from "@/lib/site";
import { Action } from "./Marks";
export const allSections = () =>
  Object.keys(sections).map((section) => ({ section }));
export type DetailProps = { params: Promise<{ section: string }> };
function parse(value: string): Section {
  if (!Object.hasOwn(sections, value)) notFound();
  return value as Section;
}
export async function sectionMeta(lang: Lang, { params }: DetailProps) {
  const value = parse((await params).section);
  return meta(lang, sections[value][lang === "fr" ? 0 : 1], {
    fr: "/" + value,
    en: "/en/" + value,
  });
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
