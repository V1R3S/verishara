// Makes the pictures of the demo for the slides and the README:
//   art/screens/call-1..4.png and hub-offline.png (English), and the same with -ar (Arabic)
//   art/screens/call-2.gif: a short silent film of call 2
// Needs the local server and ffmpeg:  npm run serve   then   node scripts/demo-media.mjs
import { chromium } from "playwright-core";
import { mkdir, readdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const BASE = process.env.BASE ?? "http://localhost:4173/scam-ishara/";
const SHOTS = [["call-1", "call=1"], ["call-2", "call=2"], ["call-3", "call=3"], ["call-4", "call=4"], ["hub-offline", "attack=offline"]];
await mkdir("art/screens", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });

async function shoot(lang, name, query) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1200 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${BASE}${lang === "ar" ? "ar/" : ""}demo/?${query}`, { waitUntil: "networkidle" });
  if (query === "call=4") { await page.waitForSelector(".act.main:not([hidden])"); await page.click(".act.main"); }
  await page.waitForSelector(".verdict:not([hidden])");
  await page.waitForTimeout(900); // let the last caption finish
  // Only the part that matters: the phone and the story beside it.
  const box = await page.locator(".bench").boundingBox();
  await page.screenshot({ path: `art/screens/${name}${lang === "ar" ? "-ar" : ""}.png`, fullPage: true, clip: { x: box.x - 24, y: box.y + (await page.evaluate(() => scrollY)) + 12, width: box.width + 48, height: box.height + 12 } });
  await context.close();
}

const jobs = ["en", "ar"].flatMap((lang) => SHOTS.map(([name, query]) => () => shoot(lang, name, query)));
const work = async () => { while (jobs.length) await jobs.shift()(); };
await Promise.all([work(), work(), work()]);

// The film is recorded alone, so that nothing else makes it stutter.
// The film of call 2, with motion on. Recorded as video, then turned into a GIF with our own palette.
const size = { width: 1180, height: 860 };
await rm("shots/film", { recursive: true, force: true });
const context = await browser.newContext({ viewport: size, recordVideo: { dir: "shots/film", size } });
const page = await context.newPage();
await page.goto(`${BASE}demo/?call=2`, { waitUntil: "networkidle" });
await page.addStyleTag({ content: ".top{display:none} html{scroll-behavior:auto!important}" });
await page.evaluate(() => scrollTo(0, document.querySelector(".bench").getBoundingClientRect().top + scrollY - 6));
await page.waitForSelector(".verdict:not([hidden])");
await page.waitForTimeout(8500);
await context.close();
await browser.close();
const film = "shots/film/" + (await readdir("shots/film")).find((f) => f.endsWith(".webm"));
const filter = "fps=9,crop=1120:800:30:30,scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=48:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle";
execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", "0.6", "-i", film, "-vf", filter, "-loop", "0", "art/screens/call-2.gif"]);
console.log("screens and film written to art/screens");
