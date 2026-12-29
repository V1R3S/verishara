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
    const d = path(["M", 262, mid, "C", 330, mid + 26, 326, s.into + 14, 386, s.into]);
    wires += `<path class="wire w${i}" d="${d}" fill="none" stroke="${ink.night}" stroke-width="5"/>`;
    capsules += capsule(d, `c${i}`, [52, 36, 70][i]);
    blocks += rect(14, s.y, 248, 92, `fill="${ink.night}"`) +
      text(138, s.y + 40, s.title, 24, ink.paper) +
      text(138, s.y + 71, s.note, 17, ink.paper, "body") +
      // the seal press on the edge of each sender, where the wire leaves
      `<circle cx="${flip(262)}" cy="${mid}" r="13" fill="${ink.amber}" stroke="${ink.night}" stroke-width="4"/>`;
  });

  const out = path(["M", 594, 240, "C", 650, 262, 690, 228, 744, 212]);
  const sneak = path(["M", 262, 520, "C", 400, 560, 470, 468, 610, 508, "S", 838, 520, 838, 408]);

  return `<svg class="hub" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="hub-t hub-d">` +
    `<title id="hub-t">${words.title}</title><desc id="hub-d">${words.desc}</desc>` +
    wires +
    `<path class="wire out" d="${out}" fill="none" stroke="${ink.green}" stroke-width="7"/>` +
    // the scammer's wire: red, with its night layer slipped off it. It never touches the hub.
    `<path d="${sneak}" fill="none" stroke="${ink.night}" stroke-width="4" transform="translate(5 6)"/>` +
    `<path class="wire sneak" d="${sneak}" fill="none" stroke="${ink.red}" stroke-width="5"/>` +
    blocks +
    // the hub: a paper house with a thick night wall, and the lens in the middle
    rect(386, 96, 208, 300, `fill="${ink.paper}" stroke="${ink.night}" stroke-width="9"`) +
    rect(386, 96, 208, 58, `fill="${ink.night}"`) +
    text(490, 135, words.hub, 27, ink.paper) +
    lens(490, 250, 112, "green", "paper") +
    text(490, 340, words.hubNote1, 16.5, ink.night, "body") +
    text(490, 362, words.hubNote2, 16.5, ink.night, "body") +
    // the phone
    rect(744, 70, 188, 338, `rx="16" fill="${ink.night}"`) +
    rect(756, 96, 164, 286, `rx="4" fill="${ink.night}" stroke="${ink.paper}" stroke-width="2.5"`) +
    lens(838, 196, 96, "green", "night") +
    text(838, 284, words.proven, 26, ink.paper) +
    text(838, 312, words.provenNote, 15, ink.paper, "body") +
    text(838, 48, words.phone, 24, ink.night) +
    // the scammer: red, and out of register
    rect(20, 480, 248, 86, `fill="none" stroke="${ink.night}" stroke-width="4"`) +
    rect(14, 474, 248, 86, `fill="${ink.red}"`) +
    text(138, 528, words.scammer, 30, ink.paper) +
    text(520, 592, words.noEvent, 20, ink.night, "body") +
    text(330, 34, words.signed, 18, ink.night, "body") +
    `<path d="${path(["M", 318, 42, "L", 318, 62])}" stroke="${ink.night}" stroke-width="2"/>` +
    capsules + capsule(out, "c-out", 50) + capsule(sneak, "c-sneak", 58, false) +
    `</svg>`;
}

/** The same picture for a narrow screen: from top to bottom instead of from side to side. */
export function hubDiagramTall(words, { mirror = false } = {}) {
  const ink = VARS, TW = 400;
  const flip = (x) => (mirror ? TW - x : x);
  const rect = (x, y, w, h, attrs) => `<rect x="${mirror ? TW - x - w : x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
  const text = (x, y, value, size, fill, display = true) =>
    `<text x="${flip(x)}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" style="font-family:var(--${display ? "display" : "body"})${display ? "" : ";font-weight:600"}">${value}</text>`;
  const lens = (x, y, size, ground) => `<g transform="translate(${flip(x) - size / 2} ${y - size / 2})">${signalSvg("green", { ground, size })}</g>`;
  const pill = (x, y, good) => `<g transform="translate(${flip(x)} ${y})"><rect x="-10" y="-19" width="20" height="38" rx="10" fill="${ink.paper}" stroke="${good ? ink.night : ink.red}" stroke-width="3.5"/>` +
    (good ? `<circle r="5.5" fill="${ink.green}" stroke="${ink.night}" stroke-width="2"/>` : `<path d="M-5 -4L5 4M5 -4L-5 4" stroke="${ink.red}" stroke-width="3"/>`) + `</g>`;
  const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  const x = flip(150), r = flip(362);
  return `<svg class="hub-tall" viewBox="0 0 ${TW} 800" role="img" aria-label="${words.desc}">` +
    line(`M${x} 200V262`, ink.night, 5) + line(`M${x} 430V492`, ink.green, 7) +
    // the scammer's wire passes the hub by, on the far side
    line(`M${r} 716V570H${flip(278)}`, ink.red, 5) +
    [words.police, words.forces, words.banks].map((name, i) => rect(12, 12 + i * 64, 276, 56, `fill="${ink.night}"`) + text(150, 48 + i * 64, name, 24, ink.paper)).join("") +
    pill(150, 230, true) + text(236, 238, words.signed, 18, ink.night, false) +
    rect(12, 262, 276, 168, `fill="${ink.paper}" stroke="${ink.night}" stroke-width="7"`) + rect(12, 262, 276, 46, `fill="${ink.night}"`) +
    text(150, 294, words.hub, 25, ink.paper) + lens(70, 368, 84, "paper") + text(200, 362, words.hubNote1, 16, ink.night, false) + text(200, 386, words.hubNote2, 16, ink.night, false) +
    pill(150, 460, true) +
    rect(22, 492, 256, 156, `rx="18" fill="${ink.night}"`) + lens(88, 570, 92, "night") + text(206, 566, words.proven, 25, ink.paper) + text(206, 592, words.provenNote, 15, ink.paper, false) +
    text(150, 674, words.phone, 22, ink.night) +
    pill(362, 640, false) +
    rect(196, 716, 192, 66, `fill="${ink.red}"`) + text(292, 758, words.scammer, 28, ink.paper) +
    `</svg>`;
}
