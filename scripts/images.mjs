// Exports the big original pictures in /art-source as small AVIF and WebP files in /art/img.
// Run it by hand after a picture changes:  npm run images
// The originals are never changed: this only resizes and crops. Nothing is redrawn or recoloured.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const SOURCE = new URL("../art-source/", import.meta.url);
const OUT = new URL("../art/img/", import.meta.url);

// Every picture the project knows, in order. A missing one is reported, and the site shows a night block.
const PICTURES = ["00-style-sheet", "01-cover", "02-two-callers", "03-signal", "04-four-calls", "05-exchange", "06-three-stops", "07-morning", "08-long-wire", "09-architecture"];
const WIDTHS = [480, 800, 1200, 1672];
const WIDE_WIDTHS = [640, 1086, 1600, 2172]; // the long banner

// The four stamps are cut out of picture 04, each with a thin night border. Measured in the original's pixels.
const STAMPS = { source: "04-four-calls", top: 147, width: 416, height: 626, lefts: [10, 424, 832, 1246], widths: [208, 416] };

// Small pieces cut from the pictures for the README and the page margins: [name, source, left, top, width, height].
const CUTS = [
  ["cut-cat", "04-four-calls", 370, 770, 270, 165], // the cat that walks under the four stamps
];

await mkdir(OUT, { recursive: true });
const manifest = {};
const missing = [];

async function save(image, name, widths, fullWidth, fullHeight) {
  const sizes = widths.filter((w) => w <= fullWidth);
  if (!sizes.includes(fullWidth) && fullWidth < widths.at(-1)) sizes.push(fullWidth);
  // All sizes at once: Node itself never works on more than four files at a time.
  await Promise.all(sizes.flatMap((width) => {
    const resized = image.clone().resize({ width });
    return [resized.clone().avif({ quality: 52, effort: 6 }).toFile(fileURLToPath(new URL(`${name}-${width}.avif`, OUT))),
      resized.clone().webp({ quality: 76, effort: 5 }).toFile(fileURLToPath(new URL(`${name}-${width}.webp`, OUT)))];
  }));
  manifest[name] = { width: fullWidth, height: fullHeight, widths: sizes };
}

const here = (await readdir(SOURCE).catch(() => [])).map((f) => f.replace(/\.png$/i, ""));
for (const name of PICTURES) {
  if (!here.includes(name)) { missing.push(name); continue; }
  const file = fileURLToPath(new URL(`${name}.png`, SOURCE));
  const { width, height } = await sharp(file).metadata();
  await save(sharp(file), name, name === "08-long-wire" ? WIDE_WIDTHS : WIDTHS, width, height);
  console.log("exported", name, `${width}x${height}`);
}

if (here.includes(STAMPS.source)) {
  const file = fileURLToPath(new URL(`${STAMPS.source}.png`, SOURCE));
  for (const [i, left] of STAMPS.lefts.entries()) {
    const stamp = sharp(await sharp(file).extract({ left, top: STAMPS.top, width: STAMPS.width, height: STAMPS.height }).png().toBuffer());
    await save(stamp, `stamp-${i + 1}`, STAMPS.widths, STAMPS.width, STAMPS.height);
  }
  console.log("cut 4 stamps");
}

for (const [name, source, left, top, width, height] of CUTS) {
  if (!here.includes(source)) continue;
  const file = fileURLToPath(new URL(`${source}.png`, SOURCE));
  const cut = sharp(await sharp(file).extract({ left, top, width, height }).png().toBuffer());
  await save(cut, name, [Math.round(width / 2), width], width, height);
}
console.log("cut", CUTS.length, "small pieces");

// One JPEG of the cover for link previews (chat apps do not all read AVIF or WebP).
if (here.includes("01-cover")) {
  const file = fileURLToPath(new URL("01-cover.png", SOURCE));
  await sharp(file).resize({ width: 1200, height: 630, fit: "cover", position: "centre" }).jpeg({ quality: 82, mozjpeg: true }).toFile(fileURLToPath(new URL("share.jpg", OUT)));
}

manifest.missing = missing;
await writeFile(new URL("../art/manifest.json", import.meta.url), JSON.stringify(manifest, null, 2) + "\n");
console.log(missing.length ? `MISSING: ${missing.join(", ")}` : "all pictures present");
if (!existsSync(SOURCE)) console.log("No /art-source folder: nothing exported.");
