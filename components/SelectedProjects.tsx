"use client";
import Image from "next/image";
import { useState } from "react";
import { Arrow, Star } from "./Marks";
import { projects, projectHref } from "@/lib/projects";
import type { Lang } from "@/lib/site";

export function SelectedProjects({ lang }: { lang: Lang }) {
  const [active, select] = useState(0);
  const chosen = projects[active];
  return (
    <>
      <h2 className="tag">
        <Star />
        {lang === "fr" ? "Projets sélectionnés" : "Selected projects"}
      </h2>
      <a
        className={"cover " + chosen.image}
        tabIndex={-1}
        aria-hidden="true"
        href={projectHref(lang, chosen.slug)}
      >
        {projects.map(({ image }) => (
          <Image
            key={image}
            className={image === chosen.image ? "current " + image : image}
            src={"/images/" + image + ".webp"}
            fill
            alt=""
            unoptimized
          />
        ))}
        <span key={chosen.slug} className="glint" />
      </a>
      <div className="pieces">
        {projects.map((p, i) => (
          <a
            key={p.slug}
            href={projectHref(lang, p.slug)}
            className={i === active ? "selected" : ""}
            onFocus={() => select(i)}
            onPointerDown={() => select(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") select(i);
            }}
          >
            <small>0{i + 1}</small>
            <div>
              <h3>
                {p[lang].name[0]} <em>{p[lang].name[1]}</em>
              </h3>
              <span>{p[lang].category}</span>
            </div>
            <Arrow angle={-45} size={34} />
          </a>
        ))}
      </div>
    </>
  );
}
