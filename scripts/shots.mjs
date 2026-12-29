// Photographs every page at 360, 768 and 1440 px, in both languages, into /shots (not committed).
// Needs the local server running:  npm run serve   then   npm run shots
// Usage: node scripts/shots.mjs [page ...] [--motion]   e.g.  node scripts/shots.mjs home how
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE ?? "http://localhost:4173/scam-ishara/";
const args = process.argv.slice(2);
const motion = args.includes("--motion");
const only = args.filter((a) => !a.startsWith("--"));
const PAGES = { home: "", how: "how/", plan: "plan/", limits: "limits/", about: "about/", demo: "demo/" };
const WIDTHS = (process.env.WIDTHS ?? "360,768,1440").split(",").map(Number);

await mkdir("shots", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const problems = [];
async function shoot(lang, name, slug, width) {
  {
    const context = await browser.newContext({ viewport: { width, height: width < 500 ? 740 : width < 1000 ? 1024 : 900 }, deviceScaleFactor: 1, reducedMotion: motion ? "no-preference" : "reduce" });
    const page = await context.newPage();
    page.on("console", (m) => { if (m.type() === "error") problems.push(`${lang}/${name}@${width}: ${m.text()}`); });
    page.on("pageerror", (e) => problems.push(`${lang}/${name}@${width}: ${e.message}`));
    page.on("requestfailed", (r) => problems.push(`${lang}/${name}@${width}: failed ${r.url()}`));
    const response = await page.goto(BASE + (lang === "ar" ? "ar/" : "") + slug, { waitUntil: "networkidle" });
    if (!response || response.status() === 404) { await context.close(); return; }
    // Walk down the page so lazy pictures load, then come back up.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      scrollTo(0, 0);
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    });
    await page.waitForTimeout(motion ? 1500 : 250);
    // Anything wider than the screen is a layout fault.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) problems.push(`${lang}/${name}@${width}: page is ${overflow}px wider than the screen`);
    await page.screenshot({ path: `shots/${lang}-${name}-${width}.jpg`, fullPage: true, type: "jpeg", quality: 72 });
    await context.close();
  }
}
const jobs = ["en", "ar"].flatMap((lang) => Object.entries(PAGES).filter(([name]) => !only.length || only.includes(name))
  .flatMap(([name, slug]) => WIDTHS.map((width) => () => shoot(lang, name, slug, width))));
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
await browser.close();
console.log(problems.length ? "PROBLEMS:\n" + problems.join("\n") : "no console errors, no failed requests, no sideways overflow");
