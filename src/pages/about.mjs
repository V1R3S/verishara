// About: who made this, why the scammer looks blurred, how it was made, and what may be reused.

export default function about(h) {
  const { words: w, base, href, plate, sheet, headline } = h;
  const t = w.about;

  const head = sheet(`
  <header class="page-head">${headline("h1", t.h1)}</header>
  ${plate("08-long-wire", t.bannerCaption, { figure: "wide", sizes: "(min-width: 80rem) 74rem, 94vw", eager: true })}
  <div class="columns">
    <div>
      <h2>${t.whoTitle}</h2>
      <p>${t.who}</p>
      <p>${t.nameNote}</p>
    </div>
    <div>
      <h2>${t.ruleTitle}</h2>
      <p>${t.rule}</p>
    </div>
  </div>
  <div class="rule-demo" aria-hidden="true">
    <p><span class="rule-word">${t.ruleDemo.real}</span><span class="rule-note">${t.ruleDemo.realNote}</span></p>
    <p><span class="rule-word slipped">${t.ruleDemo.fake}</span><span class="rule-note">${t.ruleDemo.fakeNote}</span></p>
  </div>`);

  const art = sheet(`
  <div class="split">
    <div class="split-words">
      ${headline("h2", t.artTitle)}
      <ul class="ticks">${t.art.map((a) => `<li>${a}</li>`).join("")}</ul>
    </div>
    ${plate("00-style-sheet", t.styleCaption, { sizes: "(min-width: 900px) 50vw, 100vw" })}
  </div>`, { ground: "night", cls: "art-sheet" });

  const reuse = sheet(`
  <div class="columns">
    <div><h2>${t.privacyTitle}</h2><p>${t.privacy}</p></div>
    <div><h2>${t.reuseTitle}</h2><p>${t.reuse}</p></div>
  </div>
  <h2>${t.linksTitle}</h2>
  <ul class="link-row">
    <li><a class="button" href="${href("demo")}">${w.nav.demo}</a></li>
    <li><a class="button" href="${w.github}">${t.links.github}</a></li>
    <li><a class="button" href="${base}Scam-Ishara-slides.pdf">${t.links.slides}</a></li>
    <li><a class="button" href="${w.github}/blob/main/docs/protocol.md">${t.links.protocol}</a></li>
  </ul>`, { cls: "craft" });

  return { title: t.title, description: t.description, body: head + art + reuse };
}
