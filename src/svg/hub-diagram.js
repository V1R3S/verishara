// The hub diagram, drawn by hand as SVG.
// Three kinds of senders (Dubai Police, other forces, banks and ministries) each send a signed event
// along a wire to one hub. The hub lights the citizen's phone. A scammer reaches the phone on his own
// wire, which never passes the hub: so no event, and no green.
//
// The same drawing serves English (left to right) and Arabic (right to left): mirror = true flips every x.

import { signalSvg } from "./signal.js";

const W = 960, H = 620;
const VARS = { night: "var(--night)", paper: "var(--paper)", green: "var(--green)", red: "var(--red)", amber: "var(--amber)" };

/**
 * @param {object} words  the labels, from the content files
 * @param {object} [o]
 * @param {boolean} [o.mirror]  true for right-to-left
 * @param {object} [o.inks]     hex codes for a standalone file
 */
export function hubDiagram(words, o = {}) {
  const ink = o.inks ?? VARS;
  const flip = (x) => (o.mirror ? W - x : x);
  // A path written as a list: letters stay, and of each pair of numbers the first is an x.
  const path = (list) => {
    let d = "", isX = true;
    for (const item of list) {
      if (typeof item === "string") { d += item; isX = true; continue; }
      d += (isX ? flip(item) : item) + " ";
      isX = !isX;
    }
    return d.trim();
  };
  const rect = (x, y, w, h, attrs) => `<rect x="${o.mirror ? W - x - w : x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
  const text = (x, y, words, size, fill, family = "display", extra = "") =>
    `<text x="${flip(x)}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" font-family="${family === "display" ? "Lalezar, 'IBM Plex Sans Arabic', sans-serif" : "'IBM Plex Sans', 'IBM Plex Sans Arabic', sans-serif"}" ${family === "body" ? 'font-weight="600"' : ""} ${extra}>${words}</text>`;
  const lens = (x, y, size, state, ground) =>
    `<g transform="translate(${flip(x) - size / 2} ${y - size / 2})">${signalSvg(state, { ground, inks: o.inks, size })}</g>`;

  // A capsule is the signed event on its way: a paper pill with a small seal. It rides its wire.
  // `at` is where it rests when nothing moves (reduced motion, or a picture of the diagram).
  const capsule = (wire, cls, at, sealed = true) =>
    `<g class="capsule ${cls}" style="offset-path:path('${wire}');offset-rotate:auto;offset-distance:${at}%">` +
    `<rect x="-19" y="-10" width="38" height="20" rx="10" fill="${ink.paper}" stroke="${sealed ? ink.night : ink.red}" stroke-width="3.5"/>` +
    (sealed
      ? `<circle r="5.5" fill="${ink.green}" stroke="${ink.night}" stroke-width="2"/>`
      : `<path d="M-5 -4L5 4M5 -4L-5 4" stroke="${ink.red}" stroke-width="3"/>`) +
    `</g>`;

  const senders = [
    { y: 44, title: words.police, note: words.policeNote, into: 190 },
    { y: 178, title: words.forces, note: words.sameEvent, into: 240 },
    { y: 312, title: words.banks, note: words.sameEvent, into: 290 },
  ];

  let wires = "", blocks = "", capsules = "";
  senders.forEach((s, i) => {
    const mid = s.y + 46;
    const d = path(["M", 262, mid, "C", 330, mid + 26, 340, s.into + 14, 404, s.into]);
    wires += `<path class="wire w${i}" d="${d}" fill="none" stroke="${ink.night}" stroke-width="5"/>`;
    capsules += capsule(d, `c${i}`, [52, 36, 70][i]);
    blocks += rect(14, s.y, 248, 92, `fill="${ink.night}"`) +
      text(138, s.y + 42, s.title, 24, ink.paper) +
      text(138, s.y + 70, s.note, 14, ink.paper, "body") +
      // the seal press on the edge of each sender, where the wire leaves
      `<circle cx="${flip(262)}" cy="${mid}" r="13" fill="${ink.amber}" stroke="${ink.night}" stroke-width="4"/>`;
  });

  const out = path(["M", 576, 240, "C", 630, 262, 664, 228, 716, 212]);
  const sneak = path(["M", 262, 520, "C", 400, 560, 470, 468, 600, 508, "S", 786, 520, 786, 408]);

  return `<svg class="hub" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="hub-t hub-d">` +
    `<title id="hub-t">${words.title}</title><desc id="hub-d">${words.desc}</desc>` +
    wires +
    `<path class="wire out" d="${out}" fill="none" stroke="${ink.green}" stroke-width="7"/>` +
    // the scammer's wire: red, with its night layer slipped off it. It never touches the hub.
    `<path d="${sneak}" fill="none" stroke="${ink.night}" stroke-width="4" transform="translate(5 6)"/>` +
    `<path class="wire sneak" d="${sneak}" fill="none" stroke="${ink.red}" stroke-width="5"/>` +
    blocks +
    // the hub: a paper house with a thick night wall, and the lens in the middle
    rect(404, 96, 172, 300, `fill="${ink.paper}" stroke="${ink.night}" stroke-width="9"`) +
    rect(404, 96, 172, 58, `fill="${ink.night}"`) +
    text(490, 135, words.hub, 27, ink.paper) +
    lens(490, 250, 112, "green", "paper") +
    text(490, 340, words.hubNote1, 15, ink.night, "body") +
    text(490, 362, words.hubNote2, 15, ink.night, "body") +
    // the phone
    rect(716, 70, 144, 338, `rx="16" fill="${ink.night}"`) +
    rect(728, 96, 120, 286, `rx="4" fill="${ink.night}" stroke="${ink.paper}" stroke-width="2.5"`) +
    lens(788, 196, 84, "green", "night") +
    text(788, 276, words.proven, 23, ink.paper) +
    text(788, 302, words.provenNote, 13, ink.paper, "body") +
    text(788, 48, words.phone, 24, ink.night) +
    // the scammer: red, and out of register
    rect(20, 480, 248, 86, `fill="none" stroke="${ink.night}" stroke-width="4"`) +
    rect(14, 474, 248, 86, `fill="${ink.red}"`) +
    text(138, 528, words.scammer, 30, ink.paper) +
    text(520, 592, words.noEvent, 16, ink.night, "body") +
    text(318, 34, words.signed, 15, ink.night, "body") +
    `<path d="${path(["M", 318, 42, "L", 318, 62])}" stroke="${ink.night}" stroke-width="2"/>` +
    capsules + capsule(out, "c-out", 50) + capsule(sneak, "c-sneak", 58, false) +
    `</svg>`;
}
