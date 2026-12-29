// Checks the things a screenshot cannot show:
//   keyboard: every control can be reached with Tab and shows a focus ring; the big menu opens and closes by key
//   touch:    the folded menu works with a finger
//   motion:   with motion on, nothing stays invisible after scrolling; with reduced motion, nothing is ever hidden
//   demo:     Enter on a stamp starts a call; the lens change is announced; "Hang up and call 901" only shows the notice
//   offline:  after one visit, the demo loads with no connection
// Needs the local server:  npm run serve   then   node scripts/behaviour-check.mjs
import { chromium } from "playwright-core";

const BASE = process.env.BASE ?? "http://localhost:4173/scam-ishara/";
const browser = await chromium.launch({ channel: "msedge" });
const problems = [];
const ok = [];
const check = (condition, good, bad) => (condition ? ok.push(good) : problems.push(bad));

// ---- Keyboard on the home page, in both languages, and the big menu.
async function keyboard(lang) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await page.goto(BASE + lang, { waitUntil: "networkidle" });
  const seen = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    seen.push(await page.evaluate(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return { what: el.className || el.tagName, ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2 };
    }));
  }
  check(seen.every((s) => s.ring), `${lang || "en/"} home: 12 Tab stops, every one shows a focus ring`, `${lang} home: no focus ring on ${seen.filter((s) => !s.ring).map((s) => s.what).join(", ")}`);
  const open = () => page.evaluate(() => getComputedStyle(document.querySelector(".mega")).visibility === "visible");
  await page.focus(".mega-button");
  const before = await open();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const during = await open();
  await page.keyboard.press("Tab");
  const inside = await page.evaluate(() => Boolean(document.activeElement.closest(".mega")));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const back = await page.evaluate(() => document.activeElement.className.includes("mega-button"));
  check(!before && during && inside && !(await open()) && back, `${lang || "en/"} menu: Enter opens it, Tab goes in, Escape closes it and returns`, `${lang} menu: before=${before} open=${during} inside=${inside} back=${back}`);
  await page.close();
}

// ---- Touch: the folded menu on a phone-sized page.
async function touch(lang) {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(BASE + lang, { waitUntil: "networkidle" });
  const hidden = !(await page.isVisible(".nav-link >> nth=1"));
  await page.tap(".burger");
  await page.waitForTimeout(300);
  const link = page.locator(`.bar nav a[href$="limits/"]`);
  const shown = await link.isVisible();
  await link.tap();
  await page.waitForURL(/limits/);
  check(hidden && shown, `${lang || "en/"} menu at 360 px: folded, opens with a tap, and a tap on a link leads there`, `${lang} menu at 360 px: hidden=${hidden} shown=${shown}`);
  await context.close();
}

// ---- Motion on: after scrolling to the end, nothing may be left invisible. Reduced motion: nothing is ever hidden.
async function motion(slug, reducedMotion) {
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion });
    await page.goto(BASE + slug, { waitUntil: "networkidle" });
    if (reducedMotion === "reduce") {
      const hidden = await page.evaluate(() => document.querySelectorAll(".wait").length + [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).animationName !== "none").length);
      check(hidden === 0, `${slug || "home"}: reduced motion: nothing waits, nothing is animated`, `${slug}: reduced motion: ${hidden} parts still wait or move`);
    } else {
      await page.evaluate(async () => { for (let y = 0; y <= document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } });
      await page.waitForTimeout(1800);
      const stuck = await page.evaluate(() => [...document.querySelectorAll(".wait")].map((e) => e.className));
      check(stuck.length === 0, `${slug || "home"}: with motion on, every part has arrived after scrolling`, `${slug}: still waiting: ${stuck.join(" | ")}`);
    }
    await page.close();
  }
}

// ---- The demo by keyboard, and what a screen reader is told.
async function demoByKeyboard() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const dialled = [];
  page.on("request", (r) => { if (/^tel:/.test(r.url())) dialled.push(r.url()); });
  await page.goto(BASE + "demo/", { waitUntil: "networkidle" });
  await page.focus('.pick-stamp[data-call="2"]');
  await page.keyboard.press("Enter");
  await page.waitForSelector('.screen[data-state="red"]');
  check((await page.textContent(".announcer")).includes("Not the police"), `demo: the lens change is announced: "${(await page.textContent(".announcer")).trim()}"`, "demo: the red lens was not announced");
  check(new URL(page.url()).search === "?call=2", "demo: the address became ?call=2", "demo: the address did not change");
  await page.focus(".act.main");
  await page.keyboard.press("Enter");
  check(await page.isVisible(".demo-only"), `demo: "Hang up and call 901" shows: "${(await page.textContent(".demo-only")).trim()}"`, "demo: the demo-only notice did not appear");
  check(dialled.length === 0 && !(await page.locator('a[href^="tel:"]').count()), "demo: nothing was dialled, and the page holds no tel: link", "demo: something tried to dial");
  await page.click(".next");
  await page.waitForSelector('.screen[data-state="unlit"][data-phase="talking"]');
  check(new URL(page.url()).search === "?call=3", "demo: the Next button plays the next call", "demo: the Next button did not play the next call");
  const keys = await page.evaluate(() => Object.keys(localStorage).length + document.cookie.length);
  check(keys === 0, "demo: no cookies, nothing in local storage", "demo: something was stored");
  await page.close();
}

// ---- Offline after the first visit.
async function offline() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(BASE + "demo/", { waitUntil: "networkidle" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(2500); // the worker copies the files
  await context.setOffline(true);
  const reloaded = await page.goto(BASE + "demo/?attack=tamper", { waitUntil: "load" }).then(() => true, () => false);
  const state = reloaded ? await page.waitForSelector('.screen[data-state="red"]', { timeout: 15000 }).then(() => "red", () => "none") : "none";
  const stamps = reloaded ? await page.evaluate(() => [...document.querySelectorAll(".pick-stamp img")].every((i) => i.complete && i.naturalWidth > 0)) : false;
  check(state === "red" && stamps, "offline: the demo loads with no connection, plays an attack, and shows its pictures", `offline: reloaded=${reloaded}, lens=${state}, pictures=${stamps}`);
  const other = await page.goto(BASE + "ar/demo/?call=1", { waitUntil: "load" }).then(() => page.waitForSelector('.screen[data-state="green"]', { timeout: 15000 })).then(() => true, () => false);
  check(other, "offline: the Arabic demo works too", "offline: the Arabic demo did not load");
  await context.close();
}

// Four at a time: quick, and light enough that timings stay true.
const jobs = [
  () => offline(), () => demoByKeyboard(), () => keyboard(""), () => keyboard("ar/"), () => touch(""), () => touch("ar/"),
  ...["", "how/", "plan/", "limits/", "about/", "ar/", "ar/limits/"].flatMap((slug) => ["no-preference", "reduce"].map((m) => () => motion(slug, m))),
];
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()().catch((e) => problems.push(e.message.split("\n")[0])); }));

await browser.close();
console.log(ok.map((line) => "ok  " + line).join("\n"));
console.log(problems.length ? "\nPROBLEMS:\n" + problems.join("\n") : "\nAll behaviour checks passed.");
process.exit(problems.length ? 1 : 0);
