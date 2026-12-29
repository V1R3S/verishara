// The stage of the demo: everything that touches the page. It draws what the stories tell it to draw,
// and decides nothing. (The decisions are in src/protocol, the stories in demo-scenarios.js.)
import { signalSvg } from "../svg/signal.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const STOP = Symbol("a newer story has started");

export function createStage(words) {
  const t = words.demo;
  const $ = (selector) => document.querySelector(selector);
  const screen = $(".screen");
  const el = {
    status: $(".status"), lens: $(".lens-box"), stateName: $(".state-name"), name: $(".caller-name"), number: $(".caller-number"),
    line: $(".state-line"), caption: $(".said-text"), main: $(".act.main"), second: $(".act.second"), demoOnly: $(".demo-only"),
    announcer: $(".announcer"), log: $(".log"), eventBox: $(".event-box"), verdict: $(".verdict"), map: $(".exchange-map"),
    path: [...document.querySelectorAll(".path li")],
    capsule: $("#x-capsule"), held: $("#x-held"), offline: $("#x-offline"), confirm: $("#n-confirm"), hub: $("#n-hub"),
  };
  // Phone numbers stay left-to-right inside Arabic sentences: they are wrapped in invisible direction marks.
  const upright = (value) => (/^\+[\d ]+$/.test(value) ? "\u2066" + value + "\u2069" : value);
  const fill = (text, vars = {}) => text.replace(/\{(\w+)\}/g, (_, key) => upright(String(vars[key] ?? "")));

  // ---- One story at a time. Starting a new one stops the old one at its next pause.
  let run = 0;
  const alive = (mine) => { if (mine !== run) throw STOP; };
  function wait(ms) {
    const mine = run;
    return new Promise((resolve, reject) => setTimeout(() => (mine === run ? resolve() : reject(STOP)), calm.matches ? Math.min(ms, 60) : ms));
  }

  let story = ""; // which story is playing: its name in the content files
  function begin(key) {
    run++;
    story = key;
    screen.dataset.state = "unlit";
    screen.dataset.phase = "idle";
    el.status.textContent = t.phone.incoming;
    el.lens.innerHTML = signalSvg("unlit", { ground: "night" });
    el.stateName.textContent = t.stateNames.unlit;
    for (const part of [el.name, el.number, el.line]) { part.innerHTML = "&nbsp;"; part.classList.remove("slipped"); }
    el.caption.textContent = "";
    el.main.hidden = el.second.hidden = el.demoOnly.hidden = true;
    el.log.textContent = "";
    el.eventBox.innerHTML = `<p class="no-event" lang="${words.lang}" dir="${words.dir}">${t.exchange.noEvent}</p>`;
    el.verdict.hidden = true;
    for (const row of el.path) { row.dataset.kind = "idle"; row.querySelector("p").textContent = ""; }
    el.path[0].dataset.kind = "busy";
    el.map.dataset.lens = "unlit";
    for (const wire of el.map.querySelectorAll(".wire")) wire.setAttribute("class", "wire idle");
    for (const node of el.map.querySelectorAll(".node")) node.classList.remove("off", "fake", "refuse");
    for (const part of [el.capsule, el.held, el.offline, el.confirm]) part.classList.remove("on", "swept", "done");
    $("#x-hublens").innerHTML = lensInner("unlit");
    $("#x-hub").textContent = t.exchange.hub;
    $("#x-hubnote").textContent = t.exchange.hubNote;
    $("#x-confirm").textContent = t.exchange.confirm;
    return run;
  }
  // Stop the running story but leave the stage as it is (used when the visitor hangs up).
  const halt = () => { run++; };
  const lensInner = (state) => signalSvg(state, { ground: "paper" }).replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // ---- The phone.
  const phone = {
    ring(name, number) {
      screen.dataset.phase = "ringing";
      el.status.textContent = t.phone.incoming;
      el.name.textContent = name;
      el.number.textContent = number;
    },
    answer() { screen.dataset.phase = "talking"; el.status.textContent = t.phone.onCall; },
    name(name) { el.name.textContent = name; },
    /** Show what phoneState() decided. This is the only way the lens ever changes. */
    lens({ state, message }, vars = {}) {
      screen.dataset.state = state;
      el.lens.innerHTML = signalSvg(state, { ground: "night", cls: "arrive" });
      const stateName = message === "cannot-check" ? t.stateNames.offline : t.stateNames[state];
      el.stateName.textContent = stateName;
      el.line.textContent = fill(t.lines[message], vars);
      el.map.dataset.lens = state;
      // A scammer's name and number are printed slipped, but only once the lens is red.
      el.name.classList.toggle("slipped", state === "red");
      el.number.classList.toggle("slipped", state === "red");
      el.announcer.textContent = fill(t.announce, { state: stateName, line: el.line.textContent });
    },
    /** Type what the caller says, one line after another. No voice is ever played. */
    async say(lines) {
      const mine = run;
      for (const line of lines) {
        if (calm.matches) { el.caption.textContent = line; await wait(60); continue; }
        el.caption.textContent = "";
        for (const char of line) { alive(mine); el.caption.textContent += char; await wait(char === " " ? 18 : 26); }
        await wait(1500);
      }
    },
    actions(main, second) {
      for (const [button, action] of [[el.main, main], [el.second, second]]) {
        button.hidden = !action;
        if (action) { button.textContent = action.label; button.onclick = action.run; }
      }
    },
    end(showDemoOnly) {
      screen.dataset.phase = "ended";
      el.status.textContent = t.phone.ended;
      el.demoOnly.hidden = !showDemoOnly;
    },
  };

  // ---- The log, the printed event, and the sentence at the end.
  function log(key, vars = {}, kind = "") {
    const line = document.createElement("li");
    line.textContent = fill(t.log[key], vars);
    if (kind) line.className = kind;
    el.log.append(line);
  }
  /** Print an event exactly as it was sent. `changed` names a field that was altered after signing. */
  function showEvent(event, { changed = null, decision = null } = {}) {
    const short = (value) => (value.length > 30 ? value.slice(0, 12) + "…" + value.slice(-8) : value);
    const rows = Object.entries(event).map(([key, value], i, all) =>
      `<span class="k">"${key}":</span><span class="v${key === "signature" ? " sig" : ""}${key === changed ? " changed" : ""}">"${short(value)}"${i < all.length - 1 ? "," : ""}</span>`).join("");
    el.eventBox.innerHTML = `<div class="ticket-body"><span class="brace">{</span>${rows}<span class="brace">}</span></div>` +
      (decision ? `<p class="hub-said ${decision.accepted ? "accepted" : "refused"}" lang="${words.lang}" dir="${words.dir}">${t.exchange.hub}: ${decision.accepted ? t.exchange.accepted : t.exchange.refused + ". " + t.reasons[decision.reason]}</p>` : "");
  }
  /**
   * One of the three plain sentences beside the phone: 1 the caller, 2 the hub, 3 your phone.
   * kind: plain | good | bad | amber | busy. The next row then waits its turn.
   */
  function path(n, kind, text = t.path[story][n - 1]) {
    const row = el.path[n - 1];
    row.dataset.kind = kind;
    row.querySelector("p").textContent = text;
    if (kind !== "busy" && el.path[n]?.dataset.kind === "idle") el.path[n].dataset.kind = "busy";
  }
  /** The end of a story: the last sentence, then the answer in its colour, why, and what to do. */
  function verdict(key) {
    const state = screen.dataset.state;
    path(3, { green: "good", red: "bad", amber: "amber", unlit: "plain" }[state]);
    el.verdict.dataset.state = state;
    el.verdict.querySelector(".verdict-title").textContent = t.results[state];
    el.verdict.querySelector(".verdict-why").textContent = t.verdicts[key];
    el.verdict.querySelector(".verdict-do span").textContent = t.todo[state];
    el.verdict.hidden = false;
  }

  // ---- The exchange: labels, wires, and the one capsule that travels.
  const exchange = {
    caller(key, { fake = false } = {}) {
      $("#x-caller").textContent = t.exchange[key];
      $("#n-caller").classList.toggle("fake", fake);
    },
    off(...nodes) { for (const id of nodes) $("#n-" + id).classList.add("off"); },
    wire(id, kind) { $("#w-" + id).setAttribute("class", "wire " + kind); },
    hubLens(state) { $("#x-hublens").innerHTML = lensInner(state); },
    hubLabel(title, note) { $("#x-hub").textContent = title; $("#x-hubnote").textContent = note; },
    held(on) { el.held.classList.remove("swept"); el.held.classList.toggle("on", on); },
    async sweep() { el.held.classList.add("swept"); await wait(700); el.held.classList.remove("on", "swept"); },
    offline(on) { el.offline.classList.toggle("on", on); },
    refuse() { el.hub.classList.remove("refuse"); void el.hub.getBoundingClientRect(); el.hub.classList.add("refuse"); },
    confirm(state) {
      el.confirm.classList.toggle("on", state !== "hidden");
      el.confirm.classList.toggle("done", state === "done");
      $("#x-confirm").textContent = state === "done" ? t.exchange.confirmed : t.exchange.confirm;
    },
    /**
     * Send the capsule along a wire. kind: sealed | broken | plain | amber.
     * reverse sends it backwards; until (0 to 1) makes it stop early, for an event that cannot be delivered.
     */
    async send(wireId, kind, { reverse = false, until = 1, ms = 950 } = {}) {
      const mine = run;
      const wire = $("#w-" + wireId);
      const length = wire.getTotalLength();
      el.capsule.setAttribute("class", "capsule on " + kind);
      const put = (share) => {
        const at = wire.getPointAtLength(length * (reverse ? 1 - share : share));
        el.capsule.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      };
      if (calm.matches) { put(until); await wait(60); el.capsule.classList.remove("on"); return; }
      await new Promise((resolve, reject) => {
        let start = 0;
        requestAnimationFrame(function step(now) {
          if (mine !== run) { reject(STOP); return; }
          start ||= now;
          const share = Math.min((now - start) / ms, 1);
          put(share * until);
          if (share < 1) requestAnimationFrame(step); else resolve();
        });
      });
      await wait(until < 1 ? 500 : 120);
      el.capsule.classList.remove("on");
    },
  };

  return { begin, halt, wait, phone, log, path, showEvent, verdict, exchange, words: t };
}
