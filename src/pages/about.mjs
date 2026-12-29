// About: who made this, the one rule of the art, the inks, the letters, and what may be reused.

export default function about(h) {
  const { words: w, base, href, plate, picture, slug, sheet, headline } = h;
  const t = w.about;

  const head = sheet(`
  ${slug()}
  <header class="page-head">
    <p class="kicker">${t.kicker}</p>
    ${headline("h1", t.h1)}
  </header>
  ${plate("08-long-wire", t.bannerCaption, { figure: "wide", sizes: "(min-width: 1320px) 1180px, 94vw", eager: true })}
  <div class="columns">
    <div>
      <h2 class="h3">${t.whoTitle}</h2>
      <p class="lede">${t.who}</p>
      <p>${t.nameNote}</p>
    </div>
    <div>
      <h2 class="h3">${t.ruleTitle}</h2>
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
      <ul class="ticks on-night">${t.art.map((a) => `<li>${a}</li>`).join("")}</ul>
    </div>
    ${plate("00-style-sheet", t.styleCaption, { sizes: "(min-width: 900px) 56vw, 100vw" })}
  </div>`, { ground: "night", cls: "art-sheet" });

  const craft = sheet(`
  <div class="columns">
    <div>
      ${headline("h2", t.inksTitle)}
      <ul class="inks">
        ${t.inks.map((ink) => `<li><i class="dot big ${ink.key}"></i><p><b>${w.sheet.inkNames[ink.key]}</b> <code dir="ltr">${ink.code}</code><br>${ink.use}</p></li>`).join("")}
      </ul>
    </div>
    <div>
      ${headline("h2", t.typeTitle)}
      <p class="specimen" aria-hidden="true"><span lang="en" dir="ltr">Verishara</span> <span lang="ar" dir="rtl">فيري إشارة</span></p>
      <p>${t.type}</p>
      <h2 class="h3">${t.privacyTitle}</h2>
      <p>${t.privacy}</p>
      <h2 class="h3">${t.reuseTitle}</h2>
      <p>${t.reuse}</p>
    </div>
  </div>
  <h2 class="h3">${t.linksTitle}</h2>
  <ul class="link-row">
    <li><a class="button" href="${w.github}">${t.links.github}</a></li>
    <li><a class="button" href="${base}Verishara-slides.pdf">${t.links.slides}</a></li>
    <li><a class="button" href="${w.github}/blob/main/docs/protocol.md">${t.links.protocol}</a></li>
    <li><a class="button" href="${href("demo")}">${w.nav.demo}</a></li>
  </ul>
  <p class="thanks">${t.thanks}</p>`, { cls: "craft" });

  return { title: t.title, description: t.description, body: head + art + craft };
}
