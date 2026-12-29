// The demo. Read it in this order: 1. pick a caller, 2. watch the phone, and beside it what is happening and why.
// This file only lays out the stage. What happens on it is in src/js/demo.js, and every decision is made in src/protocol.

import { exchangeSvg } from "../svg/exchange.js";

export default function demo(h) {
  const { words: w, picture, signal, sheet, headline, esc } = h;
  const t = w.demo;

  const calls = t.calls.map((c, i) => `
      <button type="button" class="pick-card pick-stamp" data-call="${i + 1}" aria-pressed="false">
        ${picture(`stamp-${i + 1}`, { alt: "", sizes: "110px", eager: true })}
        <span class="pick-label"><b>${c.label}</b><span>${c.sub}</span></span>
      </button>`).join("");

  const attacks = t.attacks.map((a, i) => `
      <button type="button" class="pick-card attack" data-attack="${a.key}" aria-pressed="false">
        <span class="pick-n" aria-hidden="true">${i + 1}</span>
        <span class="pick-label"><b>${a.label}</b><span>${a.sub}</span></span>
      </button>`).join("");

  const body = sheet(`
  <header class="demo-head">
    <div>
      ${headline("h1", t.h1)}
      <p class="lede">${t.lede}</p>
    </div>
    <div class="modes" role="group" aria-label="${esc(t.modes.label)}">
      <button type="button" class="mode" data-mode="calls" aria-pressed="true">${t.modes.calls}</button>
      <button type="button" class="mode" data-mode="fool" aria-pressed="false">${t.modes.fool}</button>
    </div>
  </header>
  <noscript><p class="big-note">${t.noscript}</p></noscript>

  <div class="pick-calls">
    <h2 class="step-title"><span aria-hidden="true">1</span>${t.pickTitle}</h2>
    <div class="cards">${calls}</div>
  </div>
  <div class="pick-attacks" hidden>
    <h2 class="step-title"><span aria-hidden="true">1</span>${t.attackTitle}</h2>
    <div class="cards five">${attacks}</div>
  </div>

  <div class="bench">
    <div class="phone-wrap">
      <div class="phone" role="group" aria-label="${esc(t.phone.label)}">
        <div class="phone-ear" aria-hidden="true"></div>
        <div class="screen" data-state="unlit" data-phase="idle">
          <p class="status">${t.phone.incoming}</p>
          <p class="caller-name">&nbsp;</p>
          <p class="caller-number" dir="ltr">&nbsp;</p>
          <div class="lens-box">${signal("unlit", { ground: "night" })}</div>
          <p class="state-name">${t.stateNames.unlit}</p>
          <p class="state-line">&nbsp;</p>
          <div class="said"><span class="said-who">${t.phone.says}</span><p class="said-text" lang="${w.lang}"></p></div>
          <div class="actions">
            <button type="button" class="act main" hidden></button>
            <button type="button" class="act second" hidden></button>
          </div>
          <p class="demo-only" hidden>${t.phone.demoOnly}</p>
        </div>
      </div>
      <p class="announcer" role="status"></p>
      <p class="made-up">${t.phone.madeUp} <button type="button" class="sound" aria-pressed="false">${t.sound.off}</button></p>
    </div>

    <div class="story">
      <h2 class="step-title"><span aria-hidden="true">2</span>${t.pathTitle}</h2>
      <ol class="path">${t.pathLabels.map((label) => `
        <li data-kind="idle"><span class="path-mark" aria-hidden="true"></span><div><h3>${label}</h3><p></p></div></li>`).join("")}
      </ol>
      <div class="verdict" hidden>
        <h3 class="verdict-title"></h3>
        <div class="verdict-body">
          <p class="verdict-why"></p>
          <p class="verdict-do"><b>${t.todoLabel}:</b> <span></span></p>
          <button type="button" class="button next"></button>
        </div>
      </div>
    </div>
  </div>

  <details class="exchange">
    <summary><span class="h3">${t.exchange.title}</span> <span class="fold-note">${t.exchange.fold}</span></summary>
    <div class="exchange-in">
      <div>${exchangeSvg(t.exchange, { mirror: w.dir === "rtl" })}</div>
      <div>
        <h3 class="mini-title">${t.exchange.logTitle}</h3>
        <ol class="log"></ol>
        <h3 class="mini-title">${t.exchange.eventTitle}</h3>
        <div class="event-box" lang="en" dir="ltr"><p class="no-event" lang="${w.lang}" dir="${w.dir}">${t.exchange.noEvent}</p></div>
      </div>
    </div>
  </details>
  <p class="simulation">${t.simulation}</p>`, { cls: "demo-sheet" }) + `
<script type="application/json" id="demo-words">${JSON.stringify({ demo: t, states: w.states, lang: w.lang, dir: w.dir }).replace(/</g, "\\u003c")}</script>`;

  return { title: t.title, description: t.description, body, styles: ["demo.css"], scripts: ["demo.js"] };
}
