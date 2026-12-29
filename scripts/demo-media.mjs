// Makes the pictures of the demo for the slides and the README:
//   art/screens/call-1..4.png and hub-offline.png (English), and the same with -ar (Arabic)
//   art/screens/call-2.gif: a short silent film of call 2
// Needs the local server and ffmpeg:  npm run serve   then   node scripts/demo-media.mjs
import { chromium } from "playwright-core";
import { mkdir, readdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const BASE = process.env.BASE ?? "http://localhost:4173/verishara/";
const SHOTS = [["call-1", "call=1"], ["call-2", "call=2"], ["call-3", "call=3"], ["call-4", "call=4"], ["hub-offline", "attack=offline"]];
await mkdir("art/screens", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });

for (const lang of ["en", "ar"]) for (const [name, query] of SHOTS) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1200 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${BASE}${lang === "ar" ? "ar/" : ""}demo/?${query}`, { waitUntil: "networkidle" });
  if (query === "call=4") { await page.waitForSelector(".act.main:not([hidden])"); await page.click(".act.main"); }
  await page.waitForSelector(".verdict:not([hidden])");
  await page.waitForTimeout(900); // let the last caption finish
  // Make the window exactly as tall as the sheet, so the always-visible line sits right under it.
  const bottom = await page.evaluate(() => Math.ceil(document.querySelector(".demo-sheet").getBoundingClientRect().bottom + scrollY));
  await page.setViewportSize({ width: 1440, height: bottom + 34 });
  await page.screenshot({ path: `art/screens/${name}${lang === "ar" ? "-ar" : ""}.png` });
  await context.close();
}

// The film of call 2, with motion on. Recorded as video, then turned into a GIF with our own palette.
const size = { width: 1180, height: 800 };
await rm("shots/film", { recursive: true, force: true });
const context = await browser.newContext({ viewport: size, recordVideo: { dir: "shots/film", size } });
const page = await context.newPage();
await page.goto(`${BASE}demo/?call=2`, { waitUntil: "networkidle" });
await page.evaluate(() => scrollTo(0, document.querySelector(".bench").getBoundingClientRect().top + scrollY - 76));
await page.waitForSelector(".verdict:not([hidden])");
await page.waitForTimeout(8500);
await context.close();
await browser.close();
const film = "shots/film/" + (await readdir("shots/film")).find((f) => f.endsWith(".webm"));
const filter = "fps=9,crop=1180:640:0:66,scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=48:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle";
execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", "0.6", "-i", film, "-vf", filter, "-loop", "0", "art/screens/call-2.gif"]);
console.log("screens and film written to art/screens");
