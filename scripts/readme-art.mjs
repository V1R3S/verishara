// Renders the designed pieces of the README as pictures, because GitHub strips CSS:
// the title, the one rule, the five inks, the hub diagram, the closing slogan. English and Arabic.
// It uses the site's own stylesheet and fonts, so the README and the site stay one family.
// Needs the local server:  npm run build && npm run serve   then   node scripts/readme-art.mjs
import { chromium } from "playwright-core";
import { mkdir, readFile } from "node:fs/promises";
import en from "../src/content/en.mjs";
import ar from "../src/content/ar.mjs";
import { signalSvg, regMark } from "../src/svg/signal.js";

const BASE = process.env.BASE ?? "http://localhost:4173/verishara/";
await mkdir("art/readme", { recursive: true });
const marks = ["tl", "tr", "bl", "br"].map((c) => regMark(c)).join("");
const dots = ["night", "green", "red", "amber", "paper"].map((k) => `<i class="dot ${k}"></i>`).join("");

function sheets(w) {
  const rtl = w.dir === "rtl";
  const other = rtl ? en : ar;
  return `
<div class="shot night" id="title">${marks}
  <div class="row">${signalSvg("green", { ground: "night" })}
    <div><h1><span lang="${w.lang}">${w.name}</span> <span class="other" lang="${other.lang}" dir="${other.dir}">${w.nameOther}</span></h1>
    <p class="slogan">${w.slogan} <span lang="${other.lang}" dir="${other.dir}" class="slogan-other">${other.slogan}</span></p></div>
  </div>
  <p class="line"><span>${w.home.kicker}</span><span class="stamp-word">${w.disclaimer}</span></p>
</div>

<div class="shot paper" id="rule">${marks}
  <div class="rule-demo">
    <p><span class="rule-word">${w.about.ruleDemo.real}</span><span class="rule-note">${w.about.ruleDemo.realNote}</span></p>
    <p><span class="rule-word slipped">${w.about.ruleDemo.fake}</span><span class="rule-note">${w.about.ruleDemo.fakeNote}</span></p>
  </div>
</div>

<div class="shot paper" id="inks">${marks}
  <ul class="ink-row">${w.about.inks.map((ink) => `<li><i class="dot big ${ink.key}"></i><b>${w.sheet.inkNames[ink.key]}</b><code dir="ltr">${ink.code}</code><span>${ink.use}</span></li>`).join("")}</ul>
</div>

<div class="shot paper" id="states">${marks}
  <ul class="state-row">${["green", "red", "unlit", "amber"].map((s) => `<li class="state">${signalSvg(s)}<p><b>${w.states[s].name}.</b> <span class="state-short">${w.states[s].short}</span></p><p class="state-text">${w.states[s].text}</p></li>`).join("")}</ul>
</div>

<div class="shot paper" id="hub">${marks}<div class="hub-frame">HUB</div></div>

<div class="shot night" id="footer">${marks}
  <p class="foot-slogan">${w.slogan}</p>
  <p class="line"><span class="stamp-word">${w.disclaimer}</span><span class="dots">${dots}</span></p>
</div>`;
}

const css = `
  body { background: var(--night); margin: 0; padding: 24px; width: 1000px; }
  .shot { position: relative; width: 1000px; padding: 46px 56px; margin-bottom: 30px; box-sizing: border-box; }
  .shot.paper { background: var(--paper) url("${BASE}assets/tex/grain-paper.svg"); color: var(--night); }
  .shot.night { background: var(--night) url("${BASE}assets/tex/grain-night.svg"); color: var(--paper); }
  #title .row { display: flex; align-items: center; gap: 34px; }
  #title .signal { width: 170px; height: 170px; }
  #title h1 { font-size: 118px; line-height: 1; margin: 0; white-space: nowrap; }
  [dir="rtl"] #title h1 { font-size: 100px; line-height: 1.25; }
  #title .other { font-size: .5em; color: var(--amber); }
  #title .slogan { font: 400 40px/1.2 var(--display); color: var(--green); margin: 4px 0 0; background: none; padding: 0; }
  #title .slogan-other { color: var(--paper); font-size: .8em; margin-inline-start: .6em; }
  .line { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin: 30px 0 0; padding-top: 18px; border-top: 2px solid currentColor; font-size: 15px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; }
  [dir="rtl"] .line { letter-spacing: 0; font-size: 18px; }
  .line .stamp-word { font-size: 16px; padding: 6px 14px; white-space: nowrap; letter-spacing: .04em; }
  .line span { white-space: nowrap; }
  #rule .rule-word { font-size: 130px; } #rule .rule-demo p { padding: 22px; }
  .ink-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px; }
  .ink-row li { display: grid; gap: 3px; font-size: 14px; line-height: 1.35; }
  .ink-row .dot.big { width: 92px; height: 92px; margin-bottom: 10px; }
  .ink-row b { font: 400 26px/1.2 var(--display); }
  #states .state-row { grid-template-columns: repeat(4, 1fr); margin: 0; }
  #states .state .signal { width: 112px; height: 112px; }
  #hub { padding: 30px; } #hub > svg:not(.reg) { width: 100%; height: auto; display: block; }
  #footer .foot-slogan { font-size: 92px; margin: 0; white-space: nowrap; } [dir="rtl"] #footer .foot-slogan { font-size: 88px; }
  .dots .dot { width: 22px; height: 22px; border-color: var(--paper); }
`;

const browser = await chromium.launch({ channel: "msedge" });
for (const w of [en, ar]) {
  const page = await browser.newPage({ viewport: { width: 1048, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  const hub = (await readFile(`art/diagram/hub.${w.lang}.svg`, "utf8")).replace(/<rect width="960" height="620"[^>]*>/, "");
  await page.goto(BASE, { waitUntil: "networkidle" }); // so that relative font addresses in the stylesheet resolve
  await page.setContent(`<!doctype html><html lang="${w.lang}" dir="${w.dir}"><head><meta charset="utf-8"><link rel="stylesheet" href="${BASE}assets/site.css"><style>${css}</style></head><body>${sheets(w).replace('<div class="hub-frame">HUB</div>', hub)}</body></html>`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  for (const id of ["title", "rule", "inks", "states", "hub", "footer"]) await page.locator("#" + id).screenshot({ path: `art/readme/${id}.${w.lang}.png` });
  await page.close();
}
await browser.close();
console.log("README pictures written to art/readme");
