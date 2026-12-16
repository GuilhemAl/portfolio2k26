import { notFound } from "next/navigation";
import Image from "next/image";
import { repo, meta, root, type Lang } from "@/lib/site";
import { projects, projectHref } from "@/lib/projects";
import { Arrow } from "./Marks";
export type ProjectProps = { params: Promise<{ slug: string }> };
export const allProjects = () => projects.map(({ slug }) => ({ slug }));
function find(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  return i;
}
export async function projectMeta(lang: Lang, { params }: ProjectProps) {
  const { slug } = await params;
  const p = projects[find(slug)][lang];
  return meta(
    lang,
    p.name.join(" "),
    { fr: projectHref("fr", slug), en: projectHref("en", slug) },
    p.lead,
  );
}
export async function Project({ lang, params }: ProjectProps & { lang: Lang }) {
  const i = find((await params).slug);
  const fr = lang === "fr";
  const project = projects[i],
    p = project[lang],
    n = (i + 1) % projects.length,
    next = projects[n];
  return (
    <main className="case light" id="main">
      <a href={root(lang) + "#projets"} className="tag">
        <Arrow angle={180} size={18} />
        {fr ? "Tous les projets" : "All projects"}
      </a>
      <figure className={"cover " + project.image}>
        <Image
          src={"/images/" + project.image + ".webp"}
          fill
          sizes="(max-width: 800px) 68vw, 42vw"
          alt={
            i === 0
              ? fr
                ? "Proposition de couverture du mémoire"
                : "Thesis cover concept"
              : ""
          }
          unoptimized
          preload
        />
      </figure>
      <article>
        <div className="stamp">{p.meta}</div>
        <h1>
          {p.name[0]} <em>{p.name[1]}</em>
        </h1>
        <p className="lead">{p.lead}</p>
        {p.text.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {i === 2 && (
          <a
            href={repo}
            className="download"
            target="_blank"
            rel="noopener noreferrer"
          >
            {fr ? "Voir le code sur GitHub" : "View the code on GitHub"}{" "}
            <Arrow angle={-45} />
          </a>
        )}
      </article>
      <a className="nextProject" href={projectHref(lang, next.slug)}>
        <small>0{n + 1} / 03</small>
        {next[lang].name.join(" ")}
        <Arrow size={24} />
      </a>
    </main>
  );
}
