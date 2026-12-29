// Honest limits: picture 07, what it can't do yet, who tried something similar, and what Verishara adds.

export default function limits(h) {
  const { words: w, href, plate, signal, slug, sheet, headline } = h;
  const t = w.limits;

  const head = sheet(`
  ${slug()}
  <header class="page-head">
    <p class="kicker">${t.kicker}</p>
    ${headline("h1", t.h1)}
    <p class="lede">${t.lede}</p>
  </header>
  ${plate("07-morning", t.plateCaption, { figure: "wide", sizes: "(min-width: 1320px) 1180px, 94vw", eager: true })}
  <ol class="limit-list">
    ${t.list.map((item, i) => `
    <li><span class="limit-n" aria-hidden="true">${i + 1}</span><h2 class="h3">${item.head}</h2><p>${item.text}</p></li>`).join("")}
  </ol>
  <p class="note with-lens">${signal("unlit")}<span>${t.nineOhOne}</span></p>`);

  const related = sheet(`
  ${headline("h2", t.relatedTitle)}
  <p class="lede">${t.relatedLede}</p>
  <div class="related" role="table" aria-label="${t.relatedTitle}">
    <div class="related-head" role="row"><span role="columnheader">${t.relatedCols.what}</span><span role="columnheader">${t.relatedCols.how}</span><span role="columnheader">${t.relatedCols.source}</span></div>
    ${t.related.map((r) => `
    <div class="related-row" role="row">
      <h3 role="cell">${r.what}</h3>
      <p role="cell">${r.how}</p>
      <p role="cell" class="sources">${r.links.map(([name, url]) => `<a href="${url}" hreflang="en">${name}</a>`).join("")}</p>
    </div>`).join("")}
  </div>
  <p class="note">${t.relatedNote}</p>`, { ground: "night", cls: "related-sheet" });

  const adds = sheet(`
  ${headline("h2", t.addsTitle)}
  <ol class="adds">
    ${t.adds.map((a) => `
    <li>${signal("green")}<div><h3>${a.head}</h3><p>${a.text}</p></div></li>`).join("")}
  </ol>
  <p class="big-note">${t.uae}</p>
  <p><a class="button" href="${href("demo")}">${w.home.button}</a></p>`, { cls: "adds-sheet" });

  return { title: t.title, description: t.description, body: head + related + adds };
}
