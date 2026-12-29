// The printer's loupe on the cover. Drag it (mouse or finger) or move it with the arrow keys.
// Inside it the picture is shown larger. When its middle comes close to the Copy, it says so.
// Where the Copy hides is written in src/data/copy-position.json; the build copies it onto the hero.
const hero = document.querySelector(".hero");
const art = hero.querySelector(".hero-art img");
const loupe = hero.querySelector(".loupe");
const note = hero.querySelector(".hero-note");

const ZOOM = 2.3;
const FOCUS = { x: 0.45, y: 1 }; // must match object-position of .hero-art img in pages.css
const copy = { x: +hero.dataset.copyX, y: +hero.dataset.copyY, r: +hero.dataset.copyR };

// Where the middle of the loupe is, as a share of the PICTURE (0 to 1), not of the screen.
let at = null;
let found = false;

// How the picture lies on the screen. It is cropped to fill its box, so part of it is outside.
function geometry() {
  const heroBox = hero.getBoundingClientRect();
  const box = art.getBoundingClientRect();
  const ratio = art.naturalWidth ? art.naturalWidth / art.naturalHeight : art.width / art.height;
  const width = Math.max(box.width, box.height * ratio);
  const height = width / ratio;
  const left = box.left - heroBox.left + (box.width - width) * FOCUS.x;
  const top = box.top - heroBox.top + (box.height - height) * FOCUS.y;
  return { width, height, left, top, ratio, box: { left: box.left - heroBox.left, top: box.top - heroBox.top, width: box.width, height: box.height } };
}

function place() {
  const g = geometry();
  if (!g.width) return;
  // First time: start in the upper right of what is visible, well away from the Copy.
  at ??= { x: (g.box.left + g.box.width * 0.7 - g.left) / g.width, y: (g.box.top + g.box.height * 0.42 - g.top) / g.height };
  // Keep the loupe over the visible part of the picture.
  const min = { x: (g.box.left - g.left) / g.width, y: (g.box.top - g.top) / g.height };
  const max = { x: (g.box.left + g.box.width - g.left) / g.width, y: (g.box.top + g.box.height - g.top) / g.height };
  at.x = Math.min(Math.max(at.x, min.x + 0.01), max.x - 0.01);
  at.y = Math.min(Math.max(at.y, min.y + 0.01), max.y - 0.01);

  loupe.style.left = g.left + at.x * g.width + "px";
  loupe.style.top = g.top + at.y * g.height + "px";
  const inner = loupe.clientWidth; // the glass, without the ring
  loupe.style.backgroundImage = `url("${big ?? art.currentSrc}")`;
  loupe.style.backgroundSize = `${g.width * ZOOM}px ${g.height * ZOOM}px`;
  loupe.style.backgroundPosition = `${inner / 2 - at.x * g.width * ZOOM}px ${inner / 2 - at.y * g.height * ZOOM}px`;
  loupe.classList.add("placed");

  // Distances are measured in picture widths, so the answer is the same on every screen.
  const near = Math.hypot(at.x - copy.x, (at.y - copy.y) / g.ratio) < copy.r;
  loupe.classList.toggle("found", near);
  if (near && !found) {
    found = true;
    note.textContent = note.dataset.found;
    note.classList.add("found");
  }
}

// The sharpest copy of the cover is fetched only once somebody touches the loupe.
let big = null;
function sharpen() {
  if (big || !art.currentSrc) return;
  const url = art.currentSrc.replace(/-\d+\.(avif|webp)$/, "-1672.$1");
  const image = new Image();
  image.onload = () => { big = url; place(); };
  image.src = url;
}

// ---- Dragging, with mouse, pen or finger.
let grip = null;
loupe.addEventListener("pointerdown", (event) => {
  loupe.setPointerCapture(event.pointerId);
  grip = { x: event.clientX, y: event.clientY, at: { ...at } };
  sharpen();
});
loupe.addEventListener("pointermove", (event) => {
  if (!grip) return;
  const g = geometry();
  at.x = grip.at.x + (event.clientX - grip.x) / g.width;
  at.y = grip.at.y + (event.clientY - grip.y) / g.height;
  place();
});
for (const end of ["pointerup", "pointercancel"]) loupe.addEventListener(end, () => { grip = null; });

// With a mouse, a click anywhere on the picture brings the loupe there.
hero.querySelector(".hero-art").addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse") return;
  const g = geometry();
  const heroBox = hero.getBoundingClientRect();
  at = { x: (event.clientX - heroBox.left - g.left) / g.width, y: (event.clientY - heroBox.top - g.top) / g.height };
  sharpen();
  place();
});

// ---- Arrow keys. Hold Shift for bigger steps.
loupe.addEventListener("keydown", (event) => {
  const step = (event.shiftKey ? 0.045 : 0.014);
  const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step * 1.6], ArrowDown: [0, step * 1.6] }[event.key];
  if (!move) return;
  event.preventDefault();
  at.x += move[0];
  at.y += move[1];
  sharpen();
  place();
});

if (art.complete) place();
art.addEventListener("load", place);
addEventListener("resize", place);
new ResizeObserver(place).observe(hero);
