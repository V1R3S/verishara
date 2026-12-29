// Home: the cover beside the opening words, then the problem, the idea, the four calls, and where to go next.

export default function home(h) {
  const { words: w, href, picture, plate, signal, sheet, headline } = h;
  const t = w.home;
  const arrow = `<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H20M13 5L20 12L13 19" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>`;

  // The words have their own side, so nothing is ever printed on top of the picture.
  const hero = `
<section class="hero">
  <div class="hero-words">
    <p class="kicker">${t.kicker}</p>
    <h1 class="title ink">${w.name}</h1>
    <p class="slogan">${w.slogan}</p>
    <p class="sentence">${t.sentence}</p>
    <p class="buttons"><a class="button" href="${href("demo")}">${t.button}</a><a class="button quiet" href="${href("how")}">${t.button2}</a></p>
  </div>
  <figure class="hero-art">${picture("01-cover", { eager: true, sizes: "(min-width: 60rem) 62vw, 130vw" })}<figcaption>${t.coverCaption}</figcaption></figure>
</section>`;

  const problem = sheet(`
  <div class="split">
    <div class="split-words">
      ${headline("h2", t.problemTitle, t.fakeWord)}
      <div class="facts">
        <div class="fact"><h3>${t.numberHead}</h3><p>${t.numberText}</p></div>
        <div class="fact"><h3>${t.voiceHead}</h3><p>${t.voiceText}</p></div>
      </div>
    </div>
    ${plate("02-two-callers", t.problemCaption, { sizes: "(min-width: 900px) 50vw, 100vw" })}
  </div>`, { cls: "problem" });

  const idea = sheet(`
  <div class="split flip">
    <div class="split-words">
      ${headline("h2", t.ideaTitle)}
      <p class="lede">${t.ideaText}</p>
    </div>
    ${plate("03-signal", t.ideaCaption, { sizes: "(min-width: 900px) 50vw, 100vw" })}
  </div>
  <div class="states" id="states">
    <h2 class="states-title">${t.statesTitle}</h2>
    <ul class="state-row">
      ${["green", "red", "unlit", "amber"].map((s) => `
      <li class="state">${signal(s)}<h3>${w.states[s].name}</h3><p class="state-short">${w.states[s].short}</p><p class="state-text">${w.states[s].text}</p></li>`).join("")}
    </ul>
    <p class="note">${t.statesNote}</p>
  </div>`, { cls: "idea" });

  const calls = sheet(`
  ${headline("h2", t.callsTitle)}
  <ol class="calls">
    ${t.calls.map((c, i) => `
    <li class="call call-${c.state}${i === 1 ? " is-fake" : ""}">
      <div class="stamp">${picture(`stamp-${i + 1}`, { sizes: "(min-width: 900px) 18vw, (min-width: 520px) 44vw, 38vw" })}</div>
      <h3>${c.who}</h3>
      <p class="call-see"><b>${t.callsSee}</b>${c.see}</p>
      <p class="call-do"><b>${t.callsDo}</b>${c.do}</p>
    </li>`).join("")}
  </ol>`, { ground: "night", cls: "four-calls", id: "calls" });

  const index = sheet(`
  ${headline("h2", t.indexTitle)}
  <ul class="index">
    ${t.index.map((item) => `
    <li${item.page === "demo" ? ' class="is-demo"' : ""}><a href="${href(item.page)}"><span class="what"><b>${w.nav[item.page]}</b><span>${item.line}</span></span>${arrow}</a></li>`).join("")}
  </ul>`, { cls: "contents" });

  return { title: t.title, description: t.description, body: hero + problem + idea + calls + index };
}
