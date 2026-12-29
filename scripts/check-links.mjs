// Checks every page in /dist: each link to another page of the site, each picture, style and script must exist,
// each picture needs an alt text, and each page needs the disclaimer. Also checks the pictures the READMEs use.
// It does not visit outside websites.   node build.mjs && node scripts/check-links.mjs
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const problems = [];
const outside = new Set();
let links = 0, pictures = 0, pages = 0;

const exists = (file) => stat(file).then(() => true, () => false);
async function walk(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(full)));
    else if (entry.name.endsWith(".html")) found.push(full);
  }
  return found;
}

for (const file of await walk(DIST)) {
  if (file.endsWith("404.html")) continue;
  pages++;
  const html = await readFile(file, "utf8");
  const where = path.relative(DIST, file).replace(/\\/g, "/");
  const targets = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const set of html.matchAll(/srcset="([^"]+)"/g)) targets.push(...set[1].split(",").map((part) => part.trim().split(" ")[0]));
  for (const target of targets) {
    if (/^(https?:|mailto:|data:)/.test(target)) { if (target.startsWith("http")) outside.add(target); continue; }
    if (target.startsWith("#")) { if (!html.includes(`id="${target.slice(1)}"`)) problems.push(`${where}: no element with id ${target}`); continue; }
    links++;
    let full = path.join(path.dirname(file), decodeURIComponent(target.split(/[?#]/)[0]));
    if (target.endsWith("/") || !path.extname(full)) full = path.join(full, "index.html");
    if (!(await exists(full))) problems.push(`${where}: ${target} does not exist`);
  }
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    pictures++;
    if (!/\balt="/.test(img[0])) problems.push(`${where}: a picture has no alt attribute`);
  }
  if (!/Student concept\. Not an official service\.|مشروع طلابي\. ليس خدمة رسمية\./.test(html)) problems.push(`${where}: the disclaimer is missing`);
  if (/(googletagmanager|google-analytics|fonts\.googleapis|<form\b|document\.cookie)/.test(html)) problems.push(`${where}: tracking, an outside font, a form or a cookie`);
}

// The READMEs: every local picture and link must exist in the repository.
for (const name of ["README.md", "README.ar.md", "docs/protocol.md", "art/README.md"]) {
  const text = await readFile(path.join(ROOT, name), "utf8");
  const targets = [...text.matchAll(/(?:src|href)="([^"]+)"/g), ...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  for (const target of targets) {
    if (/^(https?:|#)/.test(target)) { if (target.startsWith("http")) outside.add(target); continue; }
    links++;
    if (!(await exists(path.join(ROOT, path.dirname(name), target.split("#")[0])))) problems.push(`${name}: ${target} does not exist`);
  }
  if (name.startsWith("README") && !/Student concept\. Not an official service\.|مشروع طلابي\. ليس خدمة رسمية\./.test(text.slice(0, 400))) problems.push(`${name}: the disclaimer is not at the top`);
}

console.log(`${pages} pages, ${links} local links and files, ${pictures} pictures, ${outside.size} different outside links (not visited).`);
if (problems.length) { console.log("PROBLEMS:\n" + [...new Set(problems)].join("\n")); process.exit(1); }
console.log("Every local link and picture exists. Every picture has an alt text. Every page has the disclaimer.");
