// Home. The cover fills the first screen, with the loupe on top of it. Below: the problem, the idea,
// the four calls, and the way to the other sheets.

export default function home(h) {
  const { words: w, href, picture, plate, signal, slug, sheet, headline, esc, copySpot } = h;
  const t = w.home;
  const rtl = w.dir === "rtl";

  const hero = `
<section class="hero" data-copy-x="${copySpot.x}" data-copy-y="${copySpot.y}" data-copy-r="${copySpot.radius}">
  <div class="hero-art">${picture("01-cover", { eager: true, sizes: "(max-aspect-ratio: 1/1) 82vh, (max-width: 700px) 82vh, (max-aspect-ratio: 16/9) 178vh, 100vw" })}</div>
  <div class="hero-words">
    <p class="kicker">${t.kicker}</p>
    <h1 class="title">
      <span class="ink" lang="${w.lang}">${w.name}</span>
      <span class="ink title-other" lang="${rtl ? "en" : "ar"}" dir="${rtl ? "ltr" : "rtl"}">${w.nameOther}</span>
    </h1>
    <p class="slogan">${w.slogan}</p>
    <p class="sentence">${t.sentence}</p>
    <p><a class="button" href="${href("demo")}">${t.button}</a></p>
  </div>
  <button type="button" class="loupe" aria-label="${esc(t.loupeLabel)}" aria-describedby="loupe-note">
    <svg viewBox="0 0 100 100" aria-hidden="true"><g class="loupe-mark" fill="none" stroke-width="1.2"><circle cx="50" cy="50" r="13"/><path class="a" d="M50 30V70"/><path class="b" d="M30 50H70"/></g></svg>
  </button>
  <p class="hero-note" id="loupe-note" role="status" data-found="${esc(t.loupeFound)}"><span>${t.loupeHint}</span> <span class="keys">${t.loupeKeys}</span></p>
</section>`;

  const problem = sheet(`
  ${slug()}
  <div class="split">
    <div class="split-words">
      ${headline("h2", t.problemTitle, t.fakeWord)}
      <div class="facts">
        <div class="fact"><h3>${t.numberHead}</h3><p>${t.numberText}</p></div>
        <div class="fact"><h3>${t.voiceHead}</h3><p>${t.voiceText}</p></div>
      </div>
    </div>
    ${plate("02-two-callers", t.problemCaption, { sizes: "(min-width: 900px) 56vw, 100vw" })}
  </div>`, { cls: "problem" });

  const idea = sheet(`
  <div class="split flip">
    <div class="split-words">
      ${headline("h2", t.ideaTitle)}
      <p class="lede">${t.ideaText}</p>
    </div>
    ${plate("03-signal", t.ideaCaption, { sizes: "(min-width: 900px) 56vw, 100vw" })}
  </div>
  <div class="states">
    <h3 class="states-title">${t.statesTitle}</h3>
    <ul class="state-row">
      ${["green", "red", "unlit", "amber"].map((s) => `
      <li class="state">${signal(s)}<p><b>${w.states[s].name}.</b> <span class="state-short">${w.states[s].short}</span></p><p class="state-text">${w.states[s].text}</p></li>`).join("")}
    </ul>
    <p class="note">${t.statesNote}</p>
  </div>`, { cls: "idea" });

  const calls = sheet(`
  ${headline("h2", t.callsTitle)}
  <ol class="calls">
    ${t.calls.map((c, i) => `
    <li class="call call-${c.state}${i === 1 ? " is-fake" : ""}">
      <div class="stamp">${picture(`stamp-${i + 1}`, { sizes: "(min-width: 900px) 22vw, (min-width: 520px) 44vw, 80vw" })}</div>
      <h3>${i === 1 ? `<span class="slipped">${c.who}</span>` : c.who}</h3>
      <p class="call-see">${signal(i === 3 ? "green" : c.state, { ground: "night" })}<span><b>${t.callsSee}</b> ${c.see}</span></p>
      <p class="call-do"><b>${t.callsDo}</b> ${c.do}</p>
    </li>`).join("")}
  </ol>
  <p class="caption on-night">${t.callsCaption}</p>
  <div class="cat">${picture("cut-cat", { alt: "", sizes: "135px" })}</div>`, { ground: "night", cls: "four-calls" });

  const index = sheet(`
  ${headline("h2", t.indexTitle)}
  <ol class="index">
    ${t.index.map((item, i) => `
    <li${item.page === "demo" ? ' class="is-demo"' : ""}><a href="${href(item.page)}"><span class="num">${String(h.PAGES.findIndex((p) => p.key === item.page) + 1).padStart(2, "0")}</span><span class="what"><b>${w.nav[item.page]}</b><span>${item.line}</span></span><svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H20M13 5L20 12L13 19" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></a></li>`).join("")}
  </ol>`, { cls: "contents" });

  return { title: t.title, description: t.description, body: hero + problem + idea + calls + index, scripts: ["loupe.js"] };
}
