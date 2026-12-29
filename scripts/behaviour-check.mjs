// Checks the things a screenshot cannot show:
//   keyboard: every control can be reached with Tab and shows a focus ring; the loupe finds the Copy with arrow keys
//   motion:   with motion on, nothing stays invisible after scrolling; with reduced motion, nothing is ever hidden
//   demo:     Enter on a stamp starts a call; the lens change is announced; "Hang up and call 901" only shows the notice
//   offline:  after one visit, the demo loads with no connection
// Needs the local server:  npm run serve   then   node scripts/behaviour-check.mjs
import { chromium } from "playwright-core";

const BASE = process.env.BASE ?? "http://localhost:4173/verishara/";
const browser = await chromium.launch({ channel: "msedge" });
const problems = [];
const ok = [];
const check = (condition, good, bad) => (condition ? ok.push(good) : problems.push(bad));

// ---- Keyboard on the home page, in both languages.
for (const lang of ["", "ar/"]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await page.goto(BASE + lang, { waitUntil: "networkidle" });
  const seen = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press("Tab");
    seen.push(await page.evaluate(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return { what: el.className || el.tagName, ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2 };
    }));
  }
  check(seen.every((s) => s.ring), `${lang || "en/"} home: 14 Tab stops, every one shows a focus ring`, `${lang} home: no focus ring on ${seen.filter((s) => !s.ring).map((s) => s.what).join(", ")}`);
  check(seen.some((s) => String(s.what).includes("loupe")), `${lang || "en/"} home: the loupe can be reached with Tab`, `${lang} home: Tab never reaches the loupe`);
  // Find the Copy with arrow keys only.
  await page.focus(".loupe");
  const spot = await page.evaluate(() => { const h = document.querySelector(".hero"); return { x: +h.dataset.copyX, y: +h.dataset.copyY }; });
  for (let i = 0; i < 80 && !(await page.locator(".hero-note.found").count()); i++) {
    const at = await page.evaluate(() => {
      const l = document.querySelector(".loupe").getBoundingClientRect(), a = document.querySelector(".hero-art img").getBoundingClientRect();
      const ratio = 1672 / 941, w = Math.max(a.width, a.height * ratio), h = w / ratio;
      return { x: (l.left + l.width / 2 - (a.left + (a.width - w) * 0.45)) / w, y: (l.top + l.height / 2 - (a.top + (a.height - h))) / h };
    });
    const dx = spot.x - at.x, dy = spot.y - at.y;
    await page.keyboard.press(Math.abs(dx) > Math.abs(dy) * 0.6 ? (dx > 0 ? "ArrowRight" : "ArrowLeft") : (dy > 0 ? "ArrowDown" : "ArrowUp"));
  }
  const said = await page.locator(".hero-note.found").textContent().catch(() => "");
  check(Boolean(said), `${lang || "en/"} home: arrow keys find the Copy: "${said.trim()}"`, `${lang} home: arrow keys did not find the Copy`);
  await page.close();
}

// ---- Touch: drag the loupe with a finger on a phone-sized Arabic page.
{
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(BASE + "ar/", { waitUntil: "networkidle" });
  const from = await page.locator(".loupe").boundingBox();
  const target = await page.evaluate(() => {
    const h = document.querySelector(".hero"), a = document.querySelector(".hero-art img").getBoundingClientRect();
    const ratio = 1672 / 941, w = Math.max(a.width, a.height * ratio), hh = w / ratio;
    return { x: a.left + (a.width - w) * 0.45 + h.dataset.copyX * w, y: a.top + (a.height - hh) + h.dataset.copyY * hh };
  });
  const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  const cdp = await context.newCDPSession(page);
  const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: p.x, y: p.y }] });
  await touch("touchStart", start);
  for (let i = 1; i <= 12; i++) await touch("touchMove", { x: start.x + ((target.x - start.x) * i) / 12, y: start.y + ((target.y - start.y) * i) / 12 });
  await touch("touchEnd");
  check(await page.locator(".hero-note.found").count(), "ar/ home at 360 px: a finger drag finds the Copy", "ar/ home at 360 px: a finger drag did not find the Copy");
  await context.close();
}

// ---- Motion on: after scrolling to the end, nothing may be left invisible. Reduced motion: nothing is ever hidden.
for (const slug of ["", "how/", "plan/", "limits/", "about/", "ar/", "ar/limits/"]) {
  for (const reducedMotion of ["no-preference", "reduce"]) {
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
{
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
  check(await page.isVisible(".concept-line"), "demo: the concept line is on screen", "demo: the concept line is hidden");
  const keys = await page.evaluate(() => Object.keys(localStorage).length + document.cookie.length);
  check(keys === 0, "demo: no cookies, nothing in local storage", "demo: something was stored");
  await page.close();
}

// ---- Offline after the first visit.
{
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

await browser.close();
console.log(ok.map((line) => "ok  " + line).join("\n"));
console.log(problems.length ? "\nPROBLEMS:\n" + problems.join("\n") : "\nAll behaviour checks passed.");
process.exit(problems.length ? 1 : 0);
