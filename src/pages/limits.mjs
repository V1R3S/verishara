// Limitations: six short points, and a three-line answer to "doesn't this exist already?".

export default function limits(h) {
  const { words: w, href, plate, sheet, headline } = h;
  const t = w.limits;

  const head = sheet(`
  <div class="split">
    <div class="split-words">
      ${headline("h1", t.h1)}
      <p class="lede">${t.lede}</p>
    </div>
    ${plate("07-morning", t.plateCaption, { sizes: "(min-width: 900px) 50vw, 94vw", eager: true })}
  </div>
  <ol class="limit-list">
    ${t.list.map((item, i) => `
    <li><span class="limit-n" aria-hidden="true">${i + 1}</span><h2 class="h3">${item.head}</h2><p>${item.text}</p></li>`).join("")}
  </ol>`);

  const related = sheet(`
  ${headline("h2", t.relatedTitle)}
  <p class="lede">${t.relatedLede}</p>
  <table class="related">
    <thead><tr><th scope="col">${t.relatedCols.what}</th><th scope="col">${t.relatedCols.how}</th><th scope="col">${t.relatedCols.adds}</th></tr></thead>
    <tbody>${t.related.map((r) => `
      <tr class="related-row">
        <th scope="row">${r.what}<span class="sources">${r.links.map(([name, url]) => `<a href="${url}" hreflang="en">${name}</a>`).join("")}</span></th>
        <td data-head="${t.relatedCols.how}">${r.how}</td>
        <td data-head="${t.relatedCols.adds}"><b>${r.adds}</b></td>
      </tr>`).join("")}</tbody>
  </table>
  <p><a class="button" href="${href("demo")}">${w.home.button}</a></p>`, { ground: "night", cls: "related-sheet" });

  return { title: t.title, description: t.description, body: head + related };
}
