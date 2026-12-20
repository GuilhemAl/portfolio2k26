import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
const read = (path) => readFileSync(path, "utf8");
const pages = ["(fr)", "en"];
test("the GA favicon serves the common tab and bookmark sizes", () => {
  const ico = readFileSync("public/favicon.ico");
  assert.equal(ico.readUInt16LE(2), 1);
  const frames = Array.from({ length: ico.readUInt16LE(4) }, (_, index) => {
    const entry = 6 + 16 * index;
    const size = ico.readUInt32LE(entry + 8);
    const offset = ico.readUInt32LE(entry + 12);
    assert.ok(offset + size <= ico.length);
    assert.equal(ico.readUInt32BE(offset + 16), ico[entry]);
    assert.equal(ico.readUInt32BE(offset + 20), ico[entry + 1]);
    return ico[entry];
  });
  assert.deepEqual(frames, [16, 32, 48, 64]);
  assert.ok(read("lib/site.ts").includes("/favicon.ico?v=ga"));
});
test("the public CV keeps its printed QR code URL", () => {
  const file = "Guilhem Albus — CV.pdf";
  assert.deepEqual(
    readdirSync("public").filter((p) => p.endsWith(".pdf")),
    [file],
  );
  assert.ok(
    read("lib/site.ts").includes('"/' + encodeURIComponent(file) + '"'),
  );
  assert.equal(read("public/" + file).slice(0, 5), "%PDF-");
  for (const name of ["Navigation", "Contact"])
    assert.match(read("components/" + name + ".tsx"), /href=\{cv\}/);
});
test("social previews use the portfolio's own address", () => {
  const site = read("lib/site.ts");
  assert.match(site, /origin = "https:\/\/portfolio\.guilhem-albus\.com"/);
  assert.doesNotMatch(site, /VERCEL_URL/);
  for (const token of [
    "og-image-v2.png",
    "openGraph:",
    "twitter:",
    "canonical:",
    "languages:",
  ])
    assert.ok(site.includes(token), token);
  const png = readFileSync("public/og-image-v2.png");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});
test("both languages include the existing routes and project details", () => {
  for (const lang of pages) {
    for (const file of [
      "layout.tsx",
      "page.tsx",
      "[section]/page.tsx",
      (lang === "en" ? "projects" : "projets") + "/[slug]/page.tsx",
    ])
      assert.ok(existsSync("app/" + lang + "/" + file), file);
  }
  for (const route of ["about", "contact", "experience", "skills", "academics"])
    assert.ok(read("lib/site.ts").includes(route + ":"));
  const projects = read("lib/projects.ts");
  for (const slug of ["memoire", "tutoriel", "portfolio"])
    assert.ok(projects.includes('slug: "' + slug + '"'));
  assert.doesNotMatch(projects, /github\.com/);
});
test("the new assets are present and the legacy job search is gone", () => {
  for (const name of [
    "refraction",
    "guilhem",
    "portrait-veste",
    "prisme",
    "fibres",
    "memoire",
    "entreprise",
  ])
    assert.ok(statSync("public/images/" + name + ".webp").size > 1000);
  const source = ["Home", "BackgroundDetails", "Contact"]
    .map((n) => read("components/" + n + ".tsx"))
    .join("\n");
  assert.match(source, /PwC France/);
  assert.match(source, /SKEMA/);
  assert.doesNotMatch(
    source,
    /Je recherche une alternance|Je vise une alternance|cycle en V|CV Guilhem ALBUS - Chef de Projet IT|photo\.jpeg/i,
  );
});
test("the home page lists two projects and the independent practice", () => {
  const projects = read("lib/projects.ts");
  assert.match(projects, /selected = \[projects\[0\], projects\[1\]\]/);
  assert.match(projects, /venture = \{\s+image: "entreprise"/);
  const list = read("components/SelectedProjects.tsx");
  for (const token of ["selected.map", "venture[lang]", "mountPlates"])
    assert.ok(list.includes(token), token);
});
test("the light scenes stay optional", () => {
  const shell = read("components/Shell.tsx");
  assert.match(shell, /prefers-reduced-motion: reduce/);
  assert.match(shell, /WebGL2RenderingContext/);
  assert.match(read("app/light.css"), /html:not\(\.scenes\) \.home canvas/);
  for (const name of ["HeroLight", "FibreBundle", "ProfileThread"]) {
    assert.match(read("components/" + name + ".tsx"), /scenesAllowed\(\)/);
    assert.ok(read("components/Home.tsx").includes("<" + name + " />"), name);
  }
});
test("the scenes stay light on a fast display", async (t) => {
  const css = read("app/light.css");
  // The fibres carry their own soft edges and fade: no multisampling, no mask over the canvas.
  assert.match(read("lib/light/fibres.ts"), /antialias: false/);
  assert.doesNotMatch(css, /filaments canvas \{[^}]*mask-image/);
  // The glint on a plate is moved, not repainted.
  assert.doesNotMatch(css, /background-position: var\(--sheen/);
  for (const name of ["gl", "plates"])
    assert.match(read("lib/light/" + name + ".ts"), /pace\(now\)/);

  let pace;
  try {
    ({ pace } = await import(new URL("../lib/light/gl.ts", import.meta.url)));
  } catch {
    return t.skip("this Node cannot load TypeScript");
  }
  // Frames drawn per second on displays of several speeds, once the pace has settled.
  let clock = 0;
  const drawnAt = (hertz) => {
    clock += 100_000;
    let drawn = -1e9;
    const gaps = [];
    for (let frame = 0; frame < 400; frame++) {
      clock += 1000 / hertz;
      if (clock - drawn >= pace(clock)) {
        if (frame > 200) gaps.push(clock - drawn);
        drawn = clock;
      }
    }
    return (1000 * gaps.length) / gaps.reduce((a, b) => a + b, 0);
  };
  for (const [hertz, expected] of [
    [60, 60],
    [90, 90],
    [120, 60],
    [144, 72],
    [165, 82.5],
    [240, 80],
  ])
    assert.ok(Math.abs(drawnAt(hertz) - expected) < 0.5, hertz + " Hz");
});
test("search engines and AI assistants can read and identify the portfolio", () => {
  const robots = read("app/robots.ts");
  assert.match(robots, /userAgent: "\*", allow: "\/"/);
  assert.match(robots, /sitemap: origin \+ "\/sitemap\.xml"/);
  assert.doesNotMatch(robots, /disallow/i);
  const data = read("lib/structured-data.tsx");
  // The business site (guilhem-albus.com) points its founder at this exact id.
  assert.match(data, /personId = origin \+ "\/#person"/);
  for (const token of ['"Person"', '"ProfilePage"', '"WebSite"', "sameAs:"])
    assert.ok(data.includes(token), token);
  for (const lang of pages)
    assert.match(
      read("app/" + lang + "/page.tsx"),
      /<JsonLd data=\{profileGraph\(/,
    );
  const llms = read("public/llms.txt");
  assert.ok(llms.startsWith("# Guilhem Albus\n"));
  assert.ok(llms.includes("https://guilhem-albus.com/"));
  // Each section has its own search snippet instead of the home description.
  assert.match(read("components/More.tsx"), /sectionIntro\(/);
});
test("WhatsApp is one floating button, not a second phone line", () => {
  const site = read("lib/site.ts");
  assert.ok(!site.includes('["WhatsApp"'));
  assert.ok(site.includes('number: "33695636530"'));
  assert.ok(
    read("components/Shell.tsx").includes("<WhatsAppButton lang={lang} />"),
  );
  const button = read("components/WhatsAppButton.tsx");
  assert.ok(button.includes("https://wa.me/${whatsapp.number}?text=${text}"));
  assert.ok(button.includes('querySelectorAll(".endNav")'));
  assert.ok(button.includes('querySelectorAll(".progress")'));
  assert.ok(!/\.wa[^{]*\{[^}]*backdrop-filter/.test(read("app/globals.css")));
});
