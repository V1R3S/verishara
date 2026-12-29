// The demo: a phone on a printed sheet. This file only lays out the stage.
// What happens on it is in src/js/demo.js, and every decision is made in src/protocol.

import { exchangeSvg } from "../svg/exchange.js";

export default function demo(h) {
  const { words: w, picture, signal, slug, sheet, headline, esc } = h;
  const t = w.demo;

  const stamps = t.calls.map((c, i) => `
      <button type="button" class="pick-stamp" data-call="${i + 1}" aria-pressed="false">
        ${picture(`stamp-${i + 1}`, { alt: "", sizes: "(min-width: 1100px) 150px, 120px", eager: true })}
        <span class="pick-n" aria-hidden="true">${i + 1}</span>
        <span class="pick-label"><b>${c.label}</b><span>${c.sub}</span></span>
      </button>`).join("");

  const attacks = t.attacks.map((a, i) => `
      <button type="button" class="attack" data-attack="${a.key}" aria-pressed="false">
        <span class="pick-n" aria-hidden="true">${i + 1}</span>
        <span class="pick-label"><b>${a.label}</b><span>${a.sub}</span></span>
      </button>`).join("");

  const body = sheet(`
  ${slug()}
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

  <div class="bench">
    <div class="pick">
      <div class="pick-calls">
        <h2 class="h3">${t.pickTitle}</h2>
        <div class="stamps">${stamps}</div>
      </div>
      <div class="pick-attacks" hidden>
        <h2 class="h3">${t.attackTitle}</h2>
        <div class="attacks">${attacks}</div>
      </div>
      <button type="button" class="sound" aria-pressed="false">${t.sound.off}</button>
    </div>

    <div class="phone-wrap">
      <div class="phone" role="group" aria-label="${esc(t.phone.label)}">
        <div class="phone-ear" aria-hidden="true"></div>
        <div class="screen" data-state="unlit" data-phase="idle">
          <p class="status">${t.phone.incoming}</p>
          <div class="lens-box">${signal("unlit", { ground: "night" })}</div>
          <p class="state-name">${t.stateNames.unlit}</p>
          <p class="caller-name">&nbsp;</p>
          <p class="caller-number" dir="ltr">&nbsp;</p>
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
      <p class="made-up">${t.phone.madeUp}</p>
    </div>

    <details class="exchange" open>
      <summary><span class="h3">${t.exchange.title}</span> <span class="fold-note">${t.exchange.fold}</span></summary>
      ${exchangeSvg(t.exchange, { mirror: w.dir === "rtl" })}
      <h3 class="mini-title">${t.exchange.logTitle}</h3>
      <ol class="log"></ol>
      <h3 class="mini-title">${t.exchange.eventTitle}</h3>
      <div class="event-box" lang="en" dir="ltr"><p class="no-event" lang="${w.lang}" dir="${w.dir}">${t.exchange.noEvent}</p></div>
    </details>
    <div class="verdict" hidden><h2 class="mini-title">${t.exchange.verdictTitle}</h2><p></p></div>
  </div>
  <p class="simulation">${t.simulation}</p>`, { cls: "demo-sheet" }) + `
<p class="concept-line">${w.disclaimer}</p>
<script type="application/json" id="demo-words">${JSON.stringify({ demo: t, states: w.states, lang: w.lang, dir: w.dir }).replace(/</g, "\\u003c")}</script>`;

  return { title: t.title, description: t.description, body, styles: ["demo.css"], scripts: ["demo.js"] };
}
