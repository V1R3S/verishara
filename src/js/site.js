// Small touches shared by every page: the green ink bar in the menu, parts that arrive as you scroll,
// and the hub diagram that only runs while you can see it.
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// ---- The header's height, so the cover can fill exactly the rest of the first screen.
const top = document.querySelector(".top");
const measure = () => document.documentElement.style.setProperty("--top-h", top.offsetHeight + "px");
measure();
addEventListener("resize", measure);

// ---- The ink bar sits under the page you are on, and glides to the link you point at.
const nav = top.querySelector("nav");
const bar = nav.querySelector(".inkline");
const current = nav.querySelector("[aria-current]");
function moveBar(link) {
  if (!link || link.classList.contains("to-demo")) { bar.style.width = "0"; return; }
  bar.style.width = link.offsetWidth + "px";
  bar.style.translate = link.offsetLeft + "px 0"; // offsetLeft is measured from the left edge in both directions
  bar.style.insetInlineStart = "auto";
  bar.style.left = "0";
}
nav.classList.add("has-inkline");
for (const link of nav.querySelectorAll("a")) {
  link.addEventListener("pointerenter", () => moveBar(link));
  link.addEventListener("focus", () => moveBar(link));
}
nav.addEventListener("pointerleave", () => moveBar(current));
nav.addEventListener("focusout", () => moveBar(current));
addEventListener("resize", () => moveBar(current));
document.fonts.ready.then(() => moveBar(current));
moveBar(current);
requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add("ready")));
// On a narrow screen the menu scrolls sideways: bring the current page into view.
current?.scrollIntoView({ block: "nearest", inline: "center" });

// ---- Parts below the first screen wait until you reach them, then arrive. How each one moves is in motion.css.
const arrivals = document.querySelectorAll(
  ".sheet .ink, .plate, .fact, .state, .call, .cat, .index li, .step, .stop, .limit-list li, .related-row, .adds li, .inks li, " +
  ".rule-demo, .foot-slogan, .disclaimer, .sheet .lede, .big-note, .note, .ticks, .ticket, .columns > div, .plan-notes",
);
if (!calm.matches) {
  const watcher = new IntersectionObserver((entries) => {
    const together = new Map(); // how many neighbours are already arriving, so they take turns
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const turn = together.get(target.parentElement) ?? 0;
      together.set(target.parentElement, turn + 1);
      target.style.setProperty("--d", turn * 0.09 + "s");
      target.classList.replace("wait", "in");
      watcher.unobserve(target);
    }
  }, { rootMargin: "0px 0px -50px 0px" });
  for (const part of arrivals) {
    if (part.getBoundingClientRect().top < innerHeight - 50) { part.classList.add("in"); continue; } // already on screen
    part.classList.add("wait");
    watcher.observe(part);
  }
  // A sheet's registration marks turn and lock when the sheet comes into view.
  const sheets = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { target.classList.add("seen"); sheets.unobserve(target); }
  }, { rootMargin: "0px 0px -80px 0px" });
  document.querySelectorAll(".sheet").forEach((sheet) => sheets.observe(sheet));
}

// ---- The capsules of the hub diagram travel only while the diagram is on screen.
const hub = document.querySelector(".hub");
if (hub) {
  new IntersectionObserver(([entry]) => hub.classList.toggle("live", entry.isIntersecting && !calm.matches)).observe(hub);
}
