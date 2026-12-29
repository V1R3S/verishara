// The small exchange beside the demo phone, drawn by hand as SVG.
// Four places (the caller, the police system, the hub, this phone) and the wires between them.
// The demo script moves one capsule along these wires and switches the labels.
// mirror = true flips every x for right-to-left.

const W = 400, H = 440;

export function exchangeSvg(words, { mirror = false } = {}) {
  const flip = (x) => (mirror ? W - x : x);
  const path = (list) => {
    let d = "", isX = true;
    for (const item of list) {
      if (typeof item === "string") { d += item; isX = true; continue; }
      d += (isX ? flip(item) : item) + " ";
      isX = !isX;
    }
    return d.trim();
  };
  const rect = (x, y, w, h, attrs) => `<rect x="${mirror ? W - x - w : x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
  const text = (id, x, y, size, fill, words = "", family = "display") =>
    `<text id="${id}" x="${flip(x)}" y="${y}" text-anchor="middle" font-size="${size}" fill="var(--${fill})" class="${family}">${words}</text>`;
  const wire = (id, list) => `<path id="${id}" class="wire" d="${path(list)}"/>`;

  return `<svg class="exchange-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="${words.svgTitle}">
  ${wire("w-call", ["M", 52, 76, "C", 52, 250, 120, 330, 162, 376])}
  ${wire("w-dial", ["M", 172, 44, "L", 228, 44])}
  ${wire("w-event", ["M", 308, 76, "L", 308, 170])}
  ${wire("w-forge", ["M", 140, 76, "C", 140, 150, 190, 214, 228, 228])}
  ${wire("w-tell", ["M", 258, 286, "C", 258, 326, 236, 330, 226, 358])}
  <g class="node" id="n-caller">${rect(18, 18, 160, 64, 'class="ghost"')}${rect(12, 12, 160, 64, 'class="block"')}${text("x-caller", 92, 51, 20, "paper", words.officer)}</g>
  <g class="node" id="n-system">${rect(228, 12, 160, 64, 'class="block"')}${text("x-system", 308, 51, 20, "paper", words.system)}</g>
  <g class="node" id="n-confirm">${rect(12, 86, 160, 38, 'class="tag"')}${text("x-confirm", 92, 111, 14, "night", words.confirm, "body")}</g>
  <g class="node" id="n-hub">
    ${rect(228, 170, 160, 116, 'class="house"')}${rect(228, 170, 160, 34, 'class="block"')}
    ${text("x-hub", 308, 194, 18, "paper", words.hub)}
    <g transform="translate(${flip(266) - 31} 215)"><svg id="x-hublens" width="62" height="62" viewBox="0 0 100 100"></svg></g>
    <g id="x-held" transform="translate(${flip(342)} 246)"><rect x="-19" y="-10" width="38" height="20" rx="10" class="pill"/><circle r="5.5" class="seal"/></g>
    ${text("x-hubnote", 326, 306, 13, "night", words.hubNote, "body")}
    <g id="x-offline">${rect(244, 222, 128, 34, 'class="flag"')}${text("x-offline-t", 308, 245, 17, "night", words.offline)}</g>
  </g>
  <g class="node" id="n-phone">
    ${rect(158, 358, 84, 76, 'rx="12" class="block"')}
    <circle id="x-mini" cx="${flip(200)}" cy="396" r="21"/>
    ${text("x-phone", 312, 402, 17, "night", words.phone)}
  </g>
  <g id="x-capsule" class="capsule"><rect x="-19" y="-10" width="38" height="20" rx="10" class="pill"/><circle r="5.5" class="seal"/><path d="M-5 -4L5 4M5 -4L-5 4" class="cross"/></g>
</svg>`;
}
