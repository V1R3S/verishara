// Prints the contrast of every ink on every other ink, so we know which text pairs are allowed.
// WCAG: body text needs 4.5, big text (24px, or 19px bold) and shapes need 3.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
const inks = Object.fromEntries([...css.matchAll(/--(night|paper|green|red|amber):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));

function light(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const names = Object.keys(inks);
console.log("text on ground".padEnd(22), "ratio  body  big");
for (const text of names) for (const ground of names) {
  if (text === ground) continue;
  const c = contrast(inks[text], inks[ground]);
  console.log(`${text} on ${ground}`.padEnd(22), c.toFixed(2).padStart(5), c >= 4.5 ? "  yes " : "  NO  ", c >= 3 ? " yes" : " NO");
}
