// The Scam-Ishara signal: a round lens in a thick ring, with a printer's registration mark inside
// (thin circle, vertical line, horizontal line). One drawing, four states.
// Works in Node (the build writes .svg files) and in the browser (the demo redraws the lens).
//
// Every state differs by SHAPE as well as by ink, so it still reads without colour:
//   green  the mark is whole and upright: in register
//   red    the mark is cut in two halves that have slipped past each other
//   amber  the mark is turned to an X with a dashed circle: still turning, still checking
//   unlit  the lens is dark and the mark is only a thin outline

export const STATES = ["green", "red", "amber", "unlit"];

const VARS = { night: "var(--night)", paper: "var(--paper)", green: "var(--green)", red: "var(--red)", amber: "var(--amber)" };

/**
 * @param {"green"|"red"|"amber"|"unlit"} state
 * @param {object} [o]
 * @param {"paper"|"night"} [o.ground]  what the signal is printed on: the ring takes the other ink
 * @param {string} [o.label]            read aloud by screen readers; leave empty when text beside it says the same
 * @param {object} [o.inks]             hex codes, for files that cannot read the page's CSS
 * @param {number} [o.size]             width and height attribute, for standalone files
 * @param {string} [o.cls]              extra class names
 */
export function signalSvg(state, o = {}) {
  const ink = o.inks ?? VARS;
  const ground = o.ground ?? "paper";
  const ring = ground === "paper" ? ink.night : ink.paper;
  const lens = { green: ink.green, red: ink.red, amber: ink.amber, unlit: ink.night }[state];
  const mark = { green: ink.night, red: ink.paper, amber: ink.night, unlit: ink.paper }[state];
  const thin = state === "unlit" ? 1.8 : 4;
  const dash = state === "amber" ? ' stroke-dasharray="6.7 6.65"' : state === "unlit" ? ' stroke-dasharray="3 3"' : "";
  // Red: the two halves sit apart. This is the slip, and it never closes.
  const a = state === "red" ? ' style="transform:translate(-2.5px,-4.5px)"' : "";
  const b = state === "red" ? ' style="transform:translate(2.5px,4.5px)"' : "";
  // The turn is written with its own centre, so the mark also sits right in a file that has no stylesheet (the README).
  const turn = state === "amber" ? ' style="transform:rotate(45deg);transform-origin:50px 50px"' : "";
  const size = o.size ? ` width="${o.size}" height="${o.size}"` : "";
  const aria = o.label ? ` role="img" aria-label="${o.label}"` : ' aria-hidden="true"';
  return `<svg class="signal${o.cls ? " " + o.cls : ""}" data-state="${state}" viewBox="0 0 100 100"${size}${aria} xmlns="http://www.w3.org/2000/svg">` +
    `<circle class="ring" cx="50" cy="50" r="45" fill="${ring}"/>` +
    `<circle class="lens" cx="50" cy="50" r="35.5" fill="${lens}"/>` +
    `<g class="mark" fill="none" stroke="${mark}" stroke-width="${thin}"${turn}>` +
    `<g class="half a"${a}><path d="M50 33.5A16.5 16.5 0 0 0 50 66.5"${dash}/><path d="M21 50H50M50 21V79"/></g>` +
    `<g class="half b"${b}><path d="M50 33.5A16.5 16.5 0 0 1 50 66.5"${dash}/><path d="M50 50H79M50 21V79"/></g>` +
    `</g></svg>`;
}

// The small cross-in-a-circle that printers put in the corners of a sheet to line up their inks.
export function regMark(cls = "") {
  return `<svg class="reg ${cls}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 2V38M2 20H38" stroke="currentColor" stroke-width="1.6"/></svg>`;
}
