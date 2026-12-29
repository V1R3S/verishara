// The whole build. It has four small jobs:
//   1. wrap every page in the shared header and footer, once in English and once in Arabic
//   2. write the <picture> tags, with the sizes that scripts/images.mjs measured
//   3. write the hand-drawn SVGs (signals, logo, hub diagram) as files for the README
//   4. copy styles, scripts, fonts and pictures into /dist
// No framework and no dependencies: only Node.  Run it with:  node build.mjs
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import en from "./src/content/en.mjs";
import ar from "./src/content/ar.mjs";
import { signalSvg, regMark, STATES } from "./src/svg/signal.js";
import { hubDiagram } from "./src/svg/hub-diagram.js";
import { layout } from "./src/layout.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const at = (...parts) => path.join(ROOT, ...parts);
const DIST = at("dist");

// The pages, in the order of the menu. slug "" is the home page.
export const PAGES = [
  { key: "home", slug: "" },
  { key: "how", slug: "how" },
  { key: "plan", slug: "plan" },
  { key: "limits", slug: "limits" },
  { key: "about", slug: "about" },
  { key: "demo", slug: "demo" },
];
const LANGS = { en: { words: en, dir: "" }, ar: { words: ar, dir: "ar" } };

// ---- The inks are read from tokens.css, so files that cannot use CSS variables still get the same five colours.
const tokens = await readFile(at("src/styles/tokens.css"), "utf8");
const INKS = Object.fromEntries([...tokens.matchAll(/--(night|paper|green|red|amber):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));

const manifest = JSON.parse(await readFile(at("art/manifest.json"), "utf8").catch(() => "{}"));
const copySpot = JSON.parse(await readFile(at("src/data/copy-position.json"), "utf8"));

// ---- Helpers that every page receives.
function helpers(lang, page) {
  const words = LANGS[lang].words;
  const depth = (LANGS[lang].dir ? 1 : 0) + (page.slug ? 1 : 0);
  const base = depth ? "../".repeat(depth) : "./"; // to the root of the site
  const home = page.slug ? "../" : "./"; // to the home page of this language
  const href = (key) => home + (PAGES.find((p) => p.key === key).slug ? PAGES.find((p) => p.key === key).slug + "/" : "");

  // A picture in AVIF and WebP at several widths. A missing picture becomes a flat night block with its file name.
  function picture(name, { alt = words.alt[name] ?? "", sizes = "100vw", eager = false, cls = "" } = {}) {
    const m = manifest[name];
    if (!m) return `<div class="missing ${cls}" role="img" aria-label="${esc(alt)}"><span>${name}.png</span></div>`;
    const set = (ext) => m.widths.map((w) => `${base}art/img/${name}-${w}.${ext} ${w}w`).join(", ");
    const fallback = m.widths.find((w) => w >= 800) ?? m.widths.at(-1);
    return `<picture${cls ? ` class="${cls}"` : ""}>` +
      `<source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">` +
      `<source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">` +
      `<img src="${base}art/img/${name}-${fallback}.webp" width="${m.width}" height="${m.height}" alt="${esc(alt)}" ` +
      (eager ? `fetchpriority="high" decoding="sync"` : `loading="lazy" decoding="async"`) + `></picture>`;
  }
  // A picture with its print-shop caption underneath.
  const plate = (name, caption, o = {}) =>
    `<figure class="plate ${o.figure ?? ""}">${picture(name, o)}<figcaption>${caption}</figcaption></figure>`;

  const signal = (state, o = {}) => signalSvg(state, o);
  const hub = () => hubDiagram(words.hub, { mirror: words.dir === "rtl" });

  // The line at the top of a sheet, like the notes a print shop leaves in the margin.
  const n = PAGES.indexOf(page) + 1;
  const slug = () =>
    `<p class="slug"><span>${words.name}</span><span>${words.sheet.of} ${n}/${PAGES.length}</span><span>${words.nav[page.key]}</span>` +
    `<span class="dots" role="img" aria-label="${words.sheet.inks}">${["night", "green", "red", "amber", "paper"].map((k) => `<i class="dot ${k}"></i>`).join("")}</span></p>`;
  // One sheet of paper (or of night), with a registration mark in each corner.
  const sheet = (inner, { ground = "paper", cls = "", id = "" } = {}) =>
    `<section class="sheet ${ground} ${cls}"${id ? ` id="${id}"` : ""}>${["tl", "tr", "bl", "br"].map((c) => regMark(c)).join("")}${inner}</section>`;
  // A headline whose ink layers slide into register when it arrives. One word may stay slipped: the fake.
  const headline = (tag, text, fake) =>
    `<${tag} class="ink">${fake ? text.replace(fake, `<span class="slipped">${fake}</span>`) : text}</${tag}>`;

  return { words, lang, page, base, home, href, picture, plate, signal, hub, slug, sheet, headline, esc, copySpot, PAGES, INKS, manifest };
}

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// ---- Start clean.
await rm(DIST, { recursive: true, force: true });
await mkdir(at("dist/assets"), { recursive: true });

// ---- 1 and 2: the pages.
let count = 0;
for (const page of PAGES) {
  const file = at("src/pages", `${page.key}.mjs`);
  if (!existsSync(file)) continue; // a page that is not written yet is simply left out
  const { default: render } = await import(pathToUrl(file));
  for (const lang of Object.keys(LANGS)) {
    const h = helpers(lang, page);
    const html = layout(h, render(h));
    const dir = at("dist", LANGS[lang].dir, page.slug);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "index.html"), html);
    count++;
  }
}
function pathToUrl(file) { return new URL("file:///" + file.replace(/\\/g, "/")).href; }

// ---- 3: the hand-drawn SVGs as files (for the README, which cannot run our CSS).
await mkdir(at("art/signal"), { recursive: true });
await mkdir(at("art/diagram"), { recursive: true });
for (const state of STATES) {
  // On GitHub the page may be light or dark, so each signal sits on its own small square of paper.
  const chip = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="${en.states[state].name}: ${en.states[state].short}">` +
    `<rect width="120" height="120" fill="${INKS.paper}"/><g transform="translate(10 10)">${signalSvg(state, { inks: INKS, size: 100 })}</g></svg>`;
  await writeFile(at("art/signal", `${state}.svg`), chip + "\n");
}
for (const [lang, { words }] of Object.entries(LANGS)) {
  const drawing = hubDiagram(words.hub, { mirror: words.dir === "rtl", inks: INKS })
    .replace(/<svg class="hub"/, `<svg direction="${words.dir}"`)
    .replace(/(<title)/, `<rect width="960" height="620" fill="${INKS.paper}"/>$1`);
  await writeFile(at("art/diagram", `hub.${lang}.svg`), drawing + "\n");
}
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Verishara">${signalSvg("green", { inks: INKS }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
await mkdir(at("art/logo"), { recursive: true });
await writeFile(at("art/logo/verishara-mark.svg"), logo + "\n");
// The tab icon: the same mark on a disc of paper, so it shows on light and on dark tabs.
await writeFile(at("dist/favicon.svg"), logo.replace(/(<svg[^>]*>)/, `$1<circle cx="50" cy="50" r="50" fill="${INKS.paper}"/>`));

// ---- Paper grain and halftone dots, as tiny SVG tiles in our own inks. Flat specks: no blur, no gradient.
function specks(ink, count, size, seed) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; // a small repeatable dice
  let d = "";
  for (let i = 0; i < count; i++) {
    const w = rnd() < 0.9 ? 1 : 2;
    d += `M${Math.floor(rnd() * size)} ${Math.floor(rnd() * size)}h${w}v1h-${w}z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><path d="${d}" fill="${ink}"/></svg>`;
}
const dots = (ink, r) => `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"><circle cx="3" cy="3" r="${r}" fill="${ink}"/><circle cx="9" cy="9" r="${r}" fill="${ink}"/></svg>`;
await mkdir(at("dist/assets/tex"), { recursive: true });
await writeFile(at("dist/assets/tex/grain-paper.svg"), specks(INKS.night, 64, 220, 7));
await writeFile(at("dist/assets/tex/grain-night.svg"), specks(INKS.paper, 40, 220, 11));
for (const ink of ["night", "green", "red", "amber", "paper"]) await writeFile(at("dist/assets/tex", `dots-${ink}.svg`), dots(INKS[ink], 1.7));
await writeFile(at("dist/assets/tex/perf-paper.svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="8"><circle cx="8" cy="0" r="5" fill="${INKS.paper}"/></svg>`);
await writeFile(at("dist/assets/tex/perf-night.svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="8"><circle cx="8" cy="0" r="5" fill="${INKS.night}"/></svg>`);

// ---- 4: styles, scripts, fonts, pictures.
const styleOrder = ["tokens.css", "fonts.css", "base.css", "sheet.css", "pages.css", "motion.css"];
let css = "";
for (const name of styleOrder) css += `/* ${name} */\n` + (await readFile(at("src/styles", name), "utf8")) + "\n";
await writeFile(at("dist/assets/site.css"), css);
if (existsSync(at("src/styles/demo.css"))) await cp(at("src/styles/demo.css"), at("dist/assets/demo.css"));
for (const dir of ["js", "svg", "protocol", "fonts", "data"]) {
  if (existsSync(at("src", dir))) await cp(at("src", dir), at("dist/assets", dir), { recursive: true });
}
await cp(at("art"), at("dist/art"), { recursive: true, filter: (src) => !/\.(md|py)$/.test(src) && !src.includes(`${path.sep}readme${path.sep}`) });
if (existsSync(at("Verishara-slides.pdf"))) await cp(at("Verishara-slides.pdf"), at("dist/Verishara-slides.pdf"));
await writeFile(at("dist/.nojekyll"), "");
await writeFile(at("dist/404.html"), `<!doctype html><meta charset="utf-8"><title>Verishara</title><meta http-equiv="refresh" content="0; url=./"><a href="./">Verishara</a>`);

// The demo works offline after the first visit: the service worker needs the list of files to keep.
if (existsSync(at("src/sw.js"))) {
  const keep = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else keep.push(path.relative(DIST, full).replace(/\\/g, "/"));
    }
  }
  await walk(DIST);
  const wanted = keep.filter((f) => !/\.(pdf|md)$/.test(f) && !/art\/img\/(0[0235678]|cut-|share)/.test(f) && !/-(1200|1672|2172|1600)\./.test(f) && !f.startsWith("art/screens") && f !== "404.html");
  const sw = (await readFile(at("src/sw.js"), "utf8")).replace("/*FILES*/", JSON.stringify(wanted)).replace("/*VERSION*/", String(css.length + wanted.length) + "-" + Date.now().toString(36));
  await writeFile(at("dist/sw.js"), sw);
}

console.log(`built ${count} pages into dist/` + (manifest.missing?.length ? `  (missing pictures: ${manifest.missing.join(", ")})` : ""));
