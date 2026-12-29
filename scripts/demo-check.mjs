// Plays all four calls and all five attacks in a real browser, in both languages, at 360 and 1440 px,
// checks that the lens ends in the right state, and photographs each one into /shots.
// Needs the local server:  npm run serve   then   node scripts/demo-check.mjs
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE ?? "http://localhost:4173/verishara/";
const EXPECT = { "call=1": "green", "call=2": "red", "call=3": "unlit", "call=4": "green", "attack=tamper": "red", "attack=replay": "red", "attack=rogue": "red", "attack=offline": "amber", "attack=personal": "unlit" };
const WIDTHS = (process.env.WIDTHS ?? "360,1440").split(",").map(Number);
const only = process.argv.slice(2);

await mkdir("shots", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const problems = [];
let played = 0;
for (const lang of ["en", "ar"]) for (const width of WIDTHS) for (const [query, expected] of Object.entries(EXPECT)) {
  if (only.length && !only.some((o) => query.includes(o))) continue;
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 780 : 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const where = `${lang} ${query} @${width}`;
  page.on("console", (m) => { if (m.type() === "error") problems.push(`${where}: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`${where}: ${e.message}`));
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost")) problems.push(`${where}: outside request ${r.url()}`); });
  await page.goto(`${BASE}${lang === "ar" ? "ar/" : ""}demo/?${query}`, { waitUntil: "networkidle" });
  if (query === "call=4") {
    await page.waitForSelector(".act.main:not([hidden])");
    const before = await page.getAttribute(".screen", "data-state");
    if (before !== "unlit") problems.push(`${where}: before Identity Check the lens was ${before}, not unlit`);
    await page.click(".act.main");
  }
  await page.waitForSelector(".verdict:not([hidden])", { timeout: 15000, state: "attached" }).catch(() => problems.push(`${where}: the story never finished`));
  await page.waitForTimeout(400);
  const state = await page.getAttribute(".screen", "data-state");
  if (state !== expected) problems.push(`${where}: lens is ${state}, expected ${expected}`);
  const slipped = await page.locator(".caller-name.slipped").count();
  if ((state === "red") !== (slipped === 1)) problems.push(`${where}: the name is ${slipped ? "" : "not "}slipped while the lens is ${state}`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) problems.push(`${where}: page is ${overflow}px wider than the screen`);
  if (width < 500) await page.evaluate(() => { document.querySelector(".exchange").open = true; });
  await page.screenshot({ path: `shots/demo-${lang}-${query.replace("=", "-")}-${width}.jpg`, fullPage: true, type: "jpeg", quality: 72 });
  played++;
  await context.close();
}
await browser.close();
console.log(`${played} stories played.`, problems.length ? "PROBLEMS:\n" + problems.join("\n") : "Every lens ended in the right state. No errors, no outside requests.");
