// Projects: each cover is a plate of glass standing in space. Scrolling brings
// the next plate forward; the one in front follows the pointer and catches the
// light. No library: CSS 3D transforms driven by a few numbers.
import { pace, scenesAllowed } from "./gl";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};

/**
 * Brings the list and its plates to life inside the projects chapter.
 * Without the scenes (reduced motion), choosing a title simply shows its cover.
 */
export function mountPlates(section: HTMLElement, signal: AbortSignal) {
  const pin = section.parentElement;
  const cover = section.querySelector<HTMLAnchorElement>(".cover");
  const list = section.querySelector<HTMLElement>(".pieces");
  const stage = section.querySelector<HTMLElement>(".plates");
  const beam = section.querySelector<HTMLElement>(".beam");
  const tag = section.querySelector<HTMLElement>(".tag");
  if (!pin || !cover || !list || !stage || !beam || !tag) return;
  const items = [...list.querySelectorAll<HTMLAnchorElement>(":scope > a")];
  const plates = [...stage.querySelectorAll<HTMLElement>(".plate")];
  const last = items.length - 1;
  if (last < 1 || plates.length !== items.length) return;

  let shown = -1;
  let remeasureUntil = 0;
  function select(index: number) {
    if (index === shown) return;
    shown = index;
    remeasureUntil = performance.now() + 700;
    items.forEach((item, i) => item.classList.toggle("selected", i === index));
    plates.forEach((plate, i) => {
      plate.classList.toggle("front", i === index);
      // The cover keeps the name its page transition looks for.
      const name = plate.dataset.image;
      if (name) cover!.classList.toggle(name, i === index);
    });
    // The picture leads where the selected title leads.
    for (const name of ["href", "target", "rel"]) {
      const value = items[index].getAttribute(name);
      if (value) cover!.setAttribute(name, value);
      else cover!.removeAttribute(name);
    }
  }

  if (!scenesAllowed()) {
    items.forEach((item, index) => {
      item.addEventListener("focus", () => select(index), { signal });
      item.addEventListener("pointerdown", () => select(index), { signal });
      item.addEventListener(
        "pointerenter",
        (event) => {
          if (event.pointerType === "mouse") select(index);
        },
        { signal },
      );
    });
    return;
  }

  const roomy = window.matchMedia("(min-width: 801px) and (min-height: 640px)");
  const arrows = items.map(
    (item) => item.querySelector(":scope > svg") ?? item,
  );
  const tilt = { x: 0, y: 0, tx: 0, ty: 0, held: false };
  let tops = items.map(() => 0);
  let pinned = false;
  let hovered: number | null = null;
  let position = 0;
  let visible = false;
  let frame = 0;
  let before = 0;
  let drawn = -1e9;
  let clock = 0;

  // The chapter holds still while the plates turn, when the window can hold it all.
  function fit() {
    pin!.classList.remove("loose");
    const fits =
      roomy.matches &&
      tag!.offsetTop >= 84 &&
      list!.offsetTop + list!.offsetHeight <= section.clientHeight - 58 &&
      section.scrollHeight <= window.innerHeight + 2;
    pin!.classList.toggle("loose", !fits);
    pinned = fits;
    measure();
    wake();
  }
  function measure() {
    const box = cover!.getBoundingClientRect();
    const listBox = list!.getBoundingClientRect();
    // Side by side, the beam leaves the arrow of the selected title; stacked, it simply crosses the plates.
    const beside = listBox.right < box.left + 4;
    cover!.classList.toggle("beside", beside);
    if (beside) {
      const low = box.height * 0.07;
      tops = arrows.map((arrow) => {
        const mark = arrow.getBoundingClientRect();
        return Math.min(
          box.height - low,
          Math.max(low, mark.top + mark.height / 2 - box.top),
        );
      });
      beam!.style.left = (listBox.right + 14 - box.left).toFixed(1) + "px";
    } else {
      tops = items.map((_, i) => box.height * (0.3 + (0.4 * i) / last));
      beam!.style.left = (-box.width * 0.4).toFixed(1) + "px";
    }
  }

  // 0, 1, 2 with a rest on each project and a turn between them.
  function fromScroll() {
    const view = window.innerHeight;
    let t: number;
    if (pinned) {
      const box = pin!.getBoundingClientRect();
      t = clamp(-box.top / Math.max(1, box.height - view));
    } else if (cover!.classList.contains("beside")) {
      // Not pinned, list and plates side by side: one project while the chapter
      // comes in, the next when it is framed, the last as it leaves.
      const box = section.getBoundingClientRect();
      t = clamp((view * 0.35 - box.top) / Math.max(1, box.height - view * 0.4));
    } else {
      // Stacked (phones): the plates turn while they cross the screen.
      const box = cover!.getBoundingClientRect();
      t = clamp((view * 0.42 - box.top) / (view * 0.4));
    }
    const x = 0.2 + t * (last + 0.6);
    let value = 0;
    for (let step = 1; step <= last; step++) {
      value += smooth((x - step + 0.2) / 0.4);
    }
    return value;
  }

  function place() {
    plates.forEach((plate, index) => {
      const d = index - position;
      // Waiting behind, fanned out to the right.
      let x = d * 21;
      let z = -d * 175;
      let turn = -d * 15;
      let opacity = 1;
      let dim = Math.min(0.68, d * 0.52);
      if (d < 0) {
        // Leaving: it swings towards us like a door and lets go.
        const k = clamp(-d);
        x = -k * 44;
        z = k * 60;
        turn = -k * 32;
        opacity = 1 - smooth((k - 0.12) / 0.6);
        dim = 0;
      }
      plate.style.transform = `translate3d(${x.toFixed(2)}%, 0, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
      plate.style.opacity = opacity.toFixed(3);
      plate.style.setProperty("--dim", dim.toFixed(3));
      plate.style.visibility = opacity < 0.01 ? "hidden" : "visible";
    });
    stage!.style.setProperty("--rx", (-tilt.y * 4.2).toFixed(3) + "deg");
    stage!.style.setProperty("--ry", (tilt.x * 6.5).toFixed(3) + "deg");
    // The glint is three plates wide: it rests on its middle third.
    stage!.style.setProperty(
      "--sheen",
      (-33.333 + tilt.x * 30.667).toFixed(3) + "%",
    );
    // The beam continues the line of the selected title, across the gap and behind the plates.
    const lower = Math.min(last - 1, Math.floor(position));
    const mix = position - lower;
    const line = tops[lower] + (tops[lower + 1] - tops[lower]) * mix;
    beam!.style.transform = `translate3d(0, ${line.toFixed(1)}px, 0)`;
    list!.style.setProperty("--done", ((position + 1) / (last + 1)).toFixed(3));
  }

  function tick(now: number) {
    frame = 0;
    // On a fast display the plates move one frame in two, like the other scenes.
    if (now - drawn < pace(now)) {
      frame = requestAnimationFrame(tick);
      return;
    }
    drawn = now;
    const delta = Math.min(before ? now - before : 16, 50);
    before = now;
    clock += delta;
    const still = document.documentElement.classList.contains("still");
    const target = hovered ?? fromScroll();
    const settle = hovered === null ? 110 : 190;
    position += (target - position) * (1 - Math.exp(-delta / settle));
    if (Math.abs(target - position) < 0.0015) position = target;
    select(Math.round(clamp(target / last) * last));
    // With no pointer on it, the plate floats a little so the glass stays alive.
    const idleX = still ? 0 : 0.16 * Math.sin(clock / 2300);
    const idleY = still ? 0 : 0.12 * Math.sin(clock / 3100 + 1);
    const ease = 1 - Math.exp(-delta / 170);
    tilt.x += ((tilt.held ? tilt.tx : idleX) - tilt.x) * ease;
    tilt.y += ((tilt.held ? tilt.ty : idleY) - tilt.y) * ease;
    if (now < remeasureUntil) measure();
    place();
    const moving =
      position !== target || tilt.held || !still || now < remeasureUntil;
    if (visible && moving && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }
  function wake() {
    if (!frame && visible && !signal.aborted) {
      before = 0;
      frame = requestAnimationFrame(tick);
    }
  }

  // The last gesture decides: a pointer that moves over a title chooses it,
  // and the next scroll takes the choice back. A pointer that merely rests
  // on the list while the page scrolls under it chooses nothing.
  items.forEach((item, index) => {
    item.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse" || hovered === index) return;
        if (!event.movementX && !event.movementY) return;
        hovered = index;
        wake();
      },
      { passive: true, signal },
    );
    item.addEventListener("focus", () => ((hovered = index), wake()), {
      signal,
    });
    item.addEventListener("blur", () => ((hovered = null), wake()), { signal });
  });
  list.addEventListener("pointerleave", () => ((hovered = null), wake()), {
    signal,
  });
  section.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      const box = cover.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width - 0.5) * 1.5;
      const y = ((event.clientY - box.top) / box.height - 0.5) * 1.5;
      tilt.tx = Math.max(-1, Math.min(1, x));
      tilt.ty = Math.max(-1, Math.min(1, y));
      tilt.held = true;
      wake();
    },
    { passive: true, signal },
  );
  section.addEventListener(
    "pointerleave",
    () => ((tilt.held = false), wake()),
    {
      signal,
    },
  );

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  observer.observe(pin);
  const settings = new MutationObserver(wake);
  settings.observe(document.documentElement, { attributeFilter: ["class"] });
  window.addEventListener(
    "scroll",
    () => {
      hovered = null;
      wake();
    },
    { passive: true, signal },
  );
  window.addEventListener("resize", fit, { signal });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    settings.disconnect();
  });
  select(0);
  place();
  fit();
}
