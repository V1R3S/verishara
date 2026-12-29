// Renders the designed pieces of the README as pictures, because GitHub strips CSS:
// the title, the four states, the hub diagram, the closing slogan. English and Arabic, never both in one picture.
// It uses the site's own stylesheet and fonts, so the README and the site stay one family.
// Needs the local server:  npm run build && npm run serve   then   node scripts/readme-art.mjs
import { chromium } from "playwright-core";
import { mkdir, readFile } from "node:fs/promises";
import en from "../src/content/en.mjs";
import ar from "../src/content/ar.mjs";
import { signalSvg, regMark } from "../src/svg/signal.js";

const BASE = process.env.BASE ?? "http://localhost:4173/scam-ishara/";
await mkdir("art/readme", { recursive: true });
const marks = ["tl", "tr", "bl", "br"].map((c) => regMark(c)).join("");

// Each picture speaks one language only. The READMEs show the English one and then the Arabic one.
function sheets(w) {
  return `
<div class="shot night" id="title">
  <div class="row">${signalSvg("green", { ground: "night" })}
    <div><h1>${w.name}</h1><p class="slogan">${w.slogan}</p><p class="line">${w.home.kicker}</p></div>
  </div>
</div>

<div class="shot paper" id="states">${marks}
  <ul class="state-row">${["green", "red", "unlit", "amber"].map((s) => `<li class="state">${signalSvg(s)}<h3>${w.states[s].name}</h3><p class="state-short">${w.states[s].short}</p><p>${w.states[s].text}</p></li>`).join("")}</ul>
</div>

<div class="shot paper" id="hub"><div class="hub-frame">HUB</div></div>

<div class="shot night" id="footer"><p class="foot-slogan">${w.slogan}</p></div>`;
}

const css = `
  html { font-size: 16px; }
  body { background: var(--night); margin: 0; padding: 24px; width: 1000px; }
  .shot { position: relative; width: 1000px; padding: 44px 52px; margin-bottom: 30px; box-sizing: border-box; }
  .shot.paper { background: var(--paper); color: var(--night); }
  .shot.night { background: var(--night); color: var(--paper); }
  #title .row { display: flex; align-items: center; gap: 44px; }
  #title .signal { width: 200px; height: 200px; }
  #title h1 { font-size: 114px; line-height: 1; margin: 0; white-space: nowrap; }
  [dir="rtl"] #title h1 { font-size: 118px; line-height: 1.25; }
  #title .slogan { font: 400 52px/1.2 var(--display); color: var(--green); margin: 0; }
  #title .line { font-size: 22px; font-weight: 600; margin: 14px 0 0; }
  #states .state-row { grid-template-columns: repeat(4, 1fr); gap: 26px; margin: 0; }
  #states .state .signal { width: 128px; height: 128px; }
  #states p { font-size: 19px; line-height: 1.45; } #states h3 { font-size: 32px; }
  #hub { padding: 24px; } #hub > svg { width: 100%; height: auto; display: block; }
  #footer .foot-slogan { font-size: 96px; margin: 0; white-space: nowrap; } [dir="rtl"] #footer .foot-slogan { font-size: 90px; }
`;

const browser = await chromium.launch({ channel: "msedge" });
for (const w of [en, ar]) {
  const page = await browser.newPage({ viewport: { width: 1048, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  const hub = (await readFile(`art/diagram/hub.${w.lang}.svg`, "utf8")).replace(/<rect width="960" height="620"[^>]*>/, "");
  await page.goto(BASE, { waitUntil: "networkidle" }); // so that relative font addresses in the stylesheet resolve
  await page.setContent(`<!doctype html><html lang="${w.lang}" dir="${w.dir}"><head><meta charset="utf-8"><link rel="stylesheet" href="${BASE}assets/site.css"><style>${css}</style></head><body>${sheets(w).replace('<div class="hub-frame">HUB</div>', hub)}</body></html>`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  for (const id of ["title", "states", "hub", "footer"]) await page.locator("#" + id).screenshot({ path: `art/readme/${id}.${w.lang}.png` });
  await page.close();
}
await browser.close();
console.log("README pictures written to art/readme");
