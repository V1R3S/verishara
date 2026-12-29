// The demo's front door: it makes the keys, listens to the buttons, and starts the stories.
import { createStage, STOP } from "./demo-stage.js";
import { createWorld, stories } from "./demo-scenarios.js";
import * as P from "../protocol/index.js";
import { ring } from "./ring.js";

const words = JSON.parse(document.getElementById("demo-words").textContent);
const stage = createStage(words);
const base = new URL("../../", import.meta.url); // the root of the site, wherever it is served from

const calls = [...document.querySelectorAll(".pick-stamp")];
const attacks = [...document.querySelectorAll(".attack")];
const modes = [...document.querySelectorAll(".mode")];
const soundButton = document.querySelector(".sound");
const nextButton = document.querySelector(".next");
const ORDER = ["call1", "call2", "call3", "call4", ...attacks.map((button) => button.dataset.attack)];
const labelOf = (key) => (key.startsWith("call") ? words.demo.calls[key.slice(4) - 1] : words.demo.attacks.find((a) => a.key === key)).label;
// Bring a part into view, but only if its top is not on the screen already.
function bring(part) {
  const top = part.getBoundingClientRect().top;
  if (top < 80 || top > innerHeight * 0.6) scrollTo({ top: top + scrollY - 100 });
}
let world = null;
let sound = false;

/** Start a story: "call1" to "call4", or the name of an attack. */
async function play(key) {
  const isCall = key.startsWith("call");
  setMode(isCall ? "calls" : "fool");
  for (const button of calls) button.setAttribute("aria-pressed", String("call" + button.dataset.call === key));
  for (const button of attacks) button.setAttribute("aria-pressed", String(button.dataset.attack === key));
  // A link such as /demo/?call=2 opens exactly this call. Slides can point at it.
  history.replaceState(null, "", isCall ? `?call=${key.slice(4)}` : `?attack=${key}`);

  stage.begin(key);
  // The button under the answer leads to the next story, so one can simply keep pressing it.
  const following = ORDER[(ORDER.indexOf(key) + 1) % ORDER.length];
  nextButton.textContent = `${words.demo.next}: ${labelOf(following)}`;
  nextButton.onclick = () => { play(following); bring(document.querySelector(".bench")); };
  // Every story starts from a clean hub, online, with the same approved list.
  world.hub = P.createHub(world.authorities);
  world.hubOnline = true;
  if (sound) ring();
  try {
    await stories[key](stage, world, () => play(key));
  } catch (error) {
    if (error !== STOP) throw error; // STOP only means the visitor chose something else
  }
}

function setMode(mode) {
  for (const button of modes) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  document.querySelector(".pick-calls").hidden = mode !== "calls";
  document.querySelector(".pick-attacks").hidden = mode !== "fool";
}

const bench = document.querySelector(".bench");
for (const button of calls) button.addEventListener("click", () => { play("call" + button.dataset.call); bring(bench); });
for (const button of attacks) button.addEventListener("click", () => { play(button.dataset.attack); bring(bench); });
for (const button of modes) button.addEventListener("click", () => play(button.dataset.mode === "calls" ? "call1" : "tamper"));
soundButton.addEventListener("click", () => {
  sound = !sound; // off by default
  soundButton.setAttribute("aria-pressed", String(sound));
  soundButton.textContent = sound ? words.demo.sound.on : words.demo.sound.off;
  if (sound) ring();
});

world = await createWorld(words);
const query = new URLSearchParams(location.search);
const wanted = query.get("attack") ?? "call" + (query.get("call") ?? "1");
play(wanted in stories ? wanted : "call1");

// After the first visit the demo works without a connection.
if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") {
  navigator.serviceWorker?.register(new URL("sw.js", base)).catch(() => {});
}
