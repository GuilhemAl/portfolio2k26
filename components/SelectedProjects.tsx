"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Arrow, Star } from "./Marks";
import { projectHref, selected, venture } from "@/lib/projects";
import { mountPlates } from "@/lib/light/plates";
import type { Lang } from "@/lib/site";

const outside = { target: "_blank", rel: "noopener noreferrer" };

/**
 * The list and its covers. `mountPlates` takes over from here: it moves the
 * selection with the scroll, the pointer and the keyboard, so nothing in this
 * markup is re-rendered.
 */
export function SelectedProjects({ lang }: { lang: Lang }) {
  const tag = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const section = tag.current?.closest("section");
    if (!section) return;
    const controller = new AbortController();
    mountPlates(section, controller.signal);
    return () => controller.abort();
  }, []);
  const entries = [
    ...selected.map((project) => ({
      ...project[lang],
      image: project.image,
      href: projectHref(lang, project.slug),
      link: {},
    })),
    {
      ...venture[lang],
      image: venture.image,
      href: venture.href,
      link: outside,
    },
  ];
  return (
    <>
      <h2 className="tag" ref={tag}>
        <Star />
        {lang === "fr" ? "Projets sélectionnés" : "Selected projects"}
      </h2>
      <a
        className={"cover " + entries[0].image}
        tabIndex={-1}
        aria-hidden="true"
        href={entries[0].href}
      >
        <i className="beam" />
        <div className="plates">
          {entries.map(({ image }, i) => (
            <div
              key={image}
              className={i ? "plate" : "plate front"}
              data-image={image}
            >
              <Image
                className={image}
                src={"/images/" + image + ".webp"}
                fill
                alt=""
                unoptimized
              />
              <i className="sheen" />
              <b>0{i + 1}</b>
            </div>
          ))}
        </div>
      </a>
      <div className="pieces">
        {entries.map((entry, i) => (
          <a
            key={entry.href}
            href={entry.href}
            className={i ? undefined : "selected"}
            {...entry.link}
          >
            <small>0{i + 1}</small>
            <div>
              <h3>
                {entry.name[0]} <em>{entry.name[1]}</em>
              </h3>
              <span>{entry.category}</span>
              <div className="brief">
                <p>{entry.lead}</p>
              </div>
            </div>
            <Arrow angle={-45} size={34} />
          </a>
        ))}
      </div>
    </>
  );
}
