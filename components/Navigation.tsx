"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cv, gaIcon, root, type Lang } from "@/lib/site";
import { Arrow } from "./Marks";

function HomeLogo({ lang }: { lang: Lang }) {
  const mask = useId();
  return (
    <a
      className="brand"
      href={root(lang)}
      aria-label={
        lang === "fr" ? "Guilhem Albus, accueil" : "Guilhem Albus, home"
      }
    >
      <svg viewBox="0 0 576 498" aria-hidden="true">
        {/* Keep the metal and glass of the favicon, without its square background. */}
        <clipPath id={mask}>
          <path d="M480 90C400 29 303 16 202 46C83 78 7 172 9 278C9 388 97 474 219 475C321 475 384 405 403 300H374C356 363 306 407 243 408C171 408 121 358 121 281C121 182 211 116 313 115Q394 115 454 149Z" />
          <path
            clipRule="evenodd"
            d="M386 69L571 463H452L395 302H299L251 408Q229 408 205 402L258 302L158 304L186 273H268ZM310 273L358 168L405 273Z"
          />
        </clipPath>
        <g clipPath={`url(#${mask})`}>
          <image href={gaIcon} width="576" height="576" />
          <path
            className="sheen"
            d="M-120 0H-48L-226 498H-298Z"
            fill="#ffdfaa"
          />
        </g>
      </svg>
    </a>
  );
}

export function Navigation({ lang }: { lang: Lang }) {
  const path = usePathname();
  const fr = lang === "fr";
  const current = path.replace(/^\/en(?=\/|$)/, "") || "/";
  const home = current === "/";
  const other = fr
    ? current === "/"
      ? "/en"
      : "/en" + current.replace("/projets/", "/projects/")
    : current.replace("/projects/", "/projets/");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [top, setTop] = useState(true);
  const [paused, setPaused] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (document.documentElement.classList.contains("still")) {
      const id = requestAnimationFrame(() => setPaused(true));
      return () => cancelAnimationFrame(id);
    }
  }, []);
  useEffect(() => {
    const parts = document.querySelectorAll<HTMLElement>("[data-chapter]");
    const update = () => {
      setTop(window.scrollY < 20);
      const chapter = Array.from(parts).find((el) => {
        const box = el.getBoundingClientRect();
        return box.top <= 54 && box.bottom > 54;
      });
      setActive(chapter?.id || "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [path]);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 801px)");
    const leave = () => {
      if (wide.matches) menu.current?.close();
    };
    wide.addEventListener("change", leave);
    return () => wide.removeEventListener("change", leave);
  }, []);
  function close() {
    menu.current?.close();
  }
  const items = [
    ["profil", fr ? "Profil" : "Profile"],
    ["parcours", fr ? "Parcours" : "Experience"],
    ["projets", fr ? "Projets" : "Projects"],
  ];
  const nav = (
    <>
      {items.map(([id, text]) => (
        <a
          key={id}
          href={root(lang) + "#" + id}
          aria-current={
            active === id ||
            (!home &&
              ((id === "profil" && current === "/about") ||
                (id === "parcours" &&
                  ["/experience", "/academics", "/skills"].includes(current)) ||
                (id === "projets" && /^\/(projets|projects)\//.test(current))))
              ? "location"
              : undefined
          }
        >
          {text}
        </a>
      ))}
      <a
        href={cv}
        target="_blank"
        rel="noopener"
        aria-label={fr ? "Ouvrir mon CV (PDF)" : "Open my CV (PDF, in French)"}
      >
        CV <Arrow angle={-45} size={14} />
      </a>
    </>
  );
  const langs = (
    <div className="lang" aria-label={fr ? "Langue" : "Language"}>
      {(["fr", "en"] as const).map((l) =>
        l === lang ? (
          <span key={l} aria-current="true">
            {l}
          </span>
        ) : (
          <a
            key={l}
            lang={l}
            hrefLang={l}
            href={other}
            onClick={(event) => {
              if (home)
                event.currentTarget.href =
                  other + (active && active !== "accueil" ? "#" + active : "");
            }}
          >
            {l}
          </a>
        ),
      )}
    </div>
  );
  const contact = (
    <a className="contact" href={root(lang) + "#contact"}>
      Contact <Arrow angle={-45} size={18} />
    </a>
  );
  const light = !home ? active !== "contact" : active === "profil";
  const motionLabel = paused
    ? fr
      ? "Relancer les animations"
      : "Resume motion"
    : fr
      ? "Suspendre les animations"
      : "Pause motion";
  function toggleMotion() {
    document.documentElement.classList.remove("intro");
    document.documentElement.classList.toggle("still", !paused);
    setPaused(!paused);
    try {
      sessionStorage.setItem("reduced-motion", paused ? "0" : "1");
    } catch {
      // The control still works for the current page.
    }
  }
  return (
    <>
      <a className="skip" href="#main">
        {fr ? "Aller au contenu" : "Skip to content"}
      </a>
      <header
        className={[
          "mast",
          home ? "over" : "inner",
          light ? "light" : "dark",
          home && top ? "clear" : "solid",
        ].join(" ")}
      >
        <HomeLogo lang={lang} />
        <nav aria-label={fr ? "Navigation principale" : "Main navigation"}>
          {nav}
        </nav>
        <div className="tools">
          {(!home || !top) && (
            <button
              className="motion compact"
              onClick={toggleMotion}
              aria-label={motionLabel}
              title={motionLabel}
              aria-pressed={paused}
            />
          )}
          {langs}
          {contact}
        </div>
        <button
          className="menu"
          ref={opener}
          onClick={() => {
            menu.current?.showModal();
            setOpen(true);
          }}
          aria-expanded={open}
          aria-controls="drawer"
        >
          Menu{" "}
          <svg aria-hidden="true" width="23" height="15" stroke="currentColor">
            <path d="M0 4H23M0 10H23" />
          </svg>
        </button>
      </header>
      <dialog
        id="drawer"
        ref={menu}
        className="dark"
        aria-label="Menu"
        onClose={() => {
          setOpen(false);
          opener.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) close();
        }}
      >
        <div className="drawerTop">
          <HomeLogo lang={lang} />
          <button onClick={close}>{fr ? "Fermer" : "Close"} ×</button>
        </div>
        <nav>
          {nav}
          {contact}
        </nav>
        {langs}
        <button
          className="menuMotion"
          onClick={toggleMotion}
          aria-pressed={paused}
        >
          {motionLabel}
        </button>
      </dialog>
      {home && (
        <button
          className="motion"
          aria-pressed={paused}
          aria-label={motionLabel}
          title={motionLabel}
          onClick={toggleMotion}
        >
          {paused
            ? fr
              ? "Relancer les effets"
              : "Resume motion"
            : fr
              ? "Pause des effets"
              : "Pause motion"}
        </button>
      )}
    </>
  );
}
