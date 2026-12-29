// Small touches shared by every page: the menu bar, parts that arrive as you scroll,
// and the hub diagram that only runs while you can see it.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 62rem)");
const bar = document.querySelector(".bar");
const nav = bar.querySelector("nav");

// ---- The highlight behind the menu links glides to the one you point at.
const glide = nav.querySelector(".glide");
function glideTo(link) {
  if (!link || !wide.matches) { glide.classList.remove("on"); return; }
  const from = bar.getBoundingClientRect(), to = link.getBoundingClientRect();
  if (!glide.classList.contains("on")) glide.style.transitionProperty = "opacity"; // the first time it appears in place
  glide.style.width = to.width + "px";
  glide.style.height = to.height + "px";
  glide.style.translate = `${to.left - from.left - bar.clientLeft}px ${to.top - from.top - bar.clientTop}px`;
  void glide.offsetWidth;
  glide.style.transitionProperty = "";
  glide.classList.add("on");
}
for (const link of nav.querySelectorAll(".nav-link")) link.addEventListener("pointerenter", () => glideTo(link));
nav.addEventListener("pointerleave", () => glideTo(megaButton.getAttribute("aria-expanded") === "true" ? megaButton : null));

// ---- The big menu. A mouse opens it by pointing; click, touch, Enter and Escape work too.
const megaButton = nav.querySelector(".mega-button");
const mega = nav.querySelector(".mega");
let closing = 0;
function openMega(open) {
  clearTimeout(closing);
  if (open) mega.classList.add("fades");
  mega.classList.toggle("open", open);
  megaButton.setAttribute("aria-expanded", String(open));
  if (!open) glideTo(null);
}
let openedAt = 0;
const byMouse = (action) => (event) => { if (event.pointerType === "mouse" && wide.matches) action(); };
megaButton.addEventListener("pointerenter", byMouse(() => { openedAt = performance.now(); openMega(true); }));
mega.addEventListener("pointerenter", byMouse(() => clearTimeout(closing)));
for (const part of [megaButton, mega]) part.addEventListener("pointerleave", byMouse(() => { clearTimeout(closing); closing = setTimeout(() => openMega(false), 220); }));
megaButton.addEventListener("click", () => {
  if (performance.now() - openedAt < 400) return; // the mouse has just opened it: this click must not close it again
  openMega(megaButton.getAttribute("aria-expanded") !== "true");
});

// ---- On a narrow screen one button folds the whole menu in and out.
const burger = bar.querySelector(".burger");
function openMenu(open) { if (open) nav.classList.add("fades"); nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); }
burger.addEventListener("click", () => openMenu(burger.getAttribute("aria-expanded") !== "true"));

const closeAll = () => { openMega(false); openMenu(false); };
addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (mega.classList.contains("open") && mega.contains(document.activeElement)) megaButton.focus();
  if (nav.classList.contains("open")) burger.focus();
  closeAll();
});
document.addEventListener("pointerdown", (event) => { if (!bar.contains(event.target)) closeAll(); });
bar.addEventListener("focusout", (event) => { if (event.relatedTarget && !nav.contains(event.relatedTarget) && event.relatedTarget !== burger) closeAll(); });
nav.addEventListener("click", (event) => { if (event.target.closest("a")) closeAll(); });
nav.addEventListener("focusin", (event) => { if (event.target !== megaButton && !mega.contains(event.target)) openMega(false); });
wide.addEventListener("change", () => { nav.classList.remove("fades"); mega.classList.remove("fades"); closeAll(); });

// ---- Parts below the first screen wait until you reach them, then arrive. How each one moves is in motion.css.
const arrivals = document.querySelectorAll(
  ".sheet .ink, .plate, .fact, .state, .call, .index li, .step, .stop, .limit-list li, .related, .decide li, " +
  ".rule-demo, .foot-slogan, .sheet .lede, .big-note, .note, .ticks, .ticket",
);
if (!calm.matches) {
  const watcher = new IntersectionObserver((entries) => {
    const together = new Map(); // how many neighbours are already arriving, so they take turns
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const turn = together.get(target.parentElement) ?? 0;
      together.set(target.parentElement, turn + 1);
      target.style.setProperty("--d", turn * 0.07 + "s");
      target.classList.replace("wait", "in");
      watcher.unobserve(target);
    }
  }, { rootMargin: "0px 0px -40px 0px" });
  for (const part of arrivals) {
    if (part.getBoundingClientRect().top < innerHeight - 40) { part.classList.add("in"); continue; } // already on screen
    part.classList.add("wait");
    watcher.observe(part);
  }
}

// ---- The capsules of the hub diagram travel only while the diagram is on screen.
const hub = document.querySelector(".hub");
if (hub) {
  new IntersectionObserver(([entry]) => hub.classList.toggle("live", entry.isIntersecting && !calm.matches)).observe(hub);
}
