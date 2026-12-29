// Exports the big original pictures in /art-source as small AVIF and WebP files in /art/img.
// Run it by hand after a picture changes:  npm run images
// The originals are never changed: this only resizes and crops. Nothing is redrawn or recoloured.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import sharp from "sharp";

const SOURCE = new URL("../art-source/", import.meta.url);
const OUT = new URL("../art/img/", import.meta.url);

// Every picture the project knows, in order. A missing one is reported, and the site shows a night block.
const PICTURES = ["00-style-sheet", "01-cover", "02-two-callers", "03-signal", "04-four-calls", "05-exchange", "06-three-stops", "07-morning", "08-long-wire"];
const WIDTHS = [480, 800, 1200, 1672];
const WIDE_WIDTHS = [640, 1086, 1600, 2172]; // the long banner

// The four stamps are cut out of picture 04, each with a thin night border. Measured in the original's pixels.
const STAMPS = { source: "04-four-calls", top: 147, width: 416, height: 626, lefts: [10, 424, 832, 1246], widths: [208, 416] };

// Small pieces cut from the pictures for the README and the page margins: [name, source, left, top, width, height].
const CUTS = [
  ["cut-copy", "01-cover", 610, 690, 280, 251], // the Copy, hidden in his lane
  ["cut-grandma", "01-cover", 880, 540, 300, 300],
  ["cut-officer", "02-two-callers", 20, 445, 458, 480],
  ["cut-citizen", "02-two-callers", 508, 445, 660, 480],
  ["cut-scammer", "02-two-callers", 1192, 445, 460, 480],
  ["cut-cat", "04-four-calls", 370, 770, 270, 165],
  ["cut-stop-1", "06-three-stops", 0, 0, 500, 470],
  ["cut-stop-2", "06-three-stops", 500, 0, 520, 470],
  ["cut-stop-3", "06-three-stops", 1020, 0, 652, 470],
];

await mkdir(OUT, { recursive: true });
const manifest = {};
const missing = [];

async function save(image, name, widths, fullWidth, fullHeight) {
  const sizes = widths.filter((w) => w <= fullWidth);
  if (!sizes.includes(fullWidth) && fullWidth < widths.at(-1)) sizes.push(fullWidth);
  for (const width of sizes) {
    const resized = image.clone().resize({ width });
    await resized.clone().avif({ quality: 52, effort: 6 }).toFile(new URL(`${name}-${width}.avif`, OUT).pathname.slice(1));
    await resized.clone().webp({ quality: 76, effort: 5 }).toFile(new URL(`${name}-${width}.webp`, OUT).pathname.slice(1));
  }
  manifest[name] = { width: fullWidth, height: fullHeight, widths: sizes };
}

const here = (await readdir(SOURCE).catch(() => [])).map((f) => f.replace(/\.png$/i, ""));
for (const name of PICTURES) {
  if (!here.includes(name)) { missing.push(name); continue; }
  const file = new URL(`${name}.png`, SOURCE).pathname.slice(1);
  const { width, height } = await sharp(file).metadata();
  await save(sharp(file), name, name === "08-long-wire" ? WIDE_WIDTHS : WIDTHS, width, height);
  console.log("exported", name, `${width}x${height}`);
}

if (here.includes(STAMPS.source)) {
  const file = new URL(`${STAMPS.source}.png`, SOURCE).pathname.slice(1);
  for (const [i, left] of STAMPS.lefts.entries()) {
    const stamp = sharp(await sharp(file).extract({ left, top: STAMPS.top, width: STAMPS.width, height: STAMPS.height }).png().toBuffer());
    await save(stamp, `stamp-${i + 1}`, STAMPS.widths, STAMPS.width, STAMPS.height);
  }
  console.log("cut 4 stamps");
}

for (const [name, source, left, top, width, height] of CUTS) {
  if (!here.includes(source)) continue;
  const file = new URL(`${source}.png`, SOURCE).pathname.slice(1);
  const cut = sharp(await sharp(file).extract({ left, top, width, height }).png().toBuffer());
  await save(cut, name, [Math.round(width / 2), width], width, height);
}
console.log("cut", CUTS.length, "small pieces");

// One JPEG of the cover for link previews (chat apps do not all read AVIF or WebP).
if (here.includes("01-cover")) {
  const file = new URL("01-cover.png", SOURCE).pathname.slice(1);
  await sharp(file).resize({ width: 1200, height: 630, fit: "cover", position: "centre" }).jpeg({ quality: 82, mozjpeg: true }).toFile(new URL("share.jpg", OUT).pathname.slice(1));
}

manifest.missing = missing;
await writeFile(new URL("../art/manifest.json", import.meta.url), JSON.stringify(manifest, null, 2) + "\n");
console.log(missing.length ? `MISSING: ${missing.join(", ")}` : "all pictures present");
if (!existsSync(SOURCE)) console.log("No /art-source folder: nothing exported.");
