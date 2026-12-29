// The plan: picture 06 and the three stops, set like a ferry timetable.

export default function plan(h) {
  const { words: w, href, plate, signal, slug, sheet, headline } = h;
  const t = w.plan;

  const head = sheet(`
  ${slug()}
  <header class="page-head">
    <p class="kicker">${t.kicker}</p>
    ${headline("h1", t.h1)}
    <p class="lede">${t.lede}</p>
  </header>
  ${plate("06-three-stops", t.plateCaption, { figure: "wide", sizes: "(min-width: 1320px) 1180px, 94vw", eager: true })}
  <ol class="stops">
    ${t.stops.map((s, i) => `
    <li class="stop">
      <div class="stop-lamp">${signal("green")}<span class="stop-n">${t.stop} ${i + 1}</span></div>
      <h2>${s.name}</h2>
      <p class="stop-line">${s.line}</p>
      <dl>
        <dt>${t.cols.citizen}</dt><dd>${s.citizen}</dd>
        <dt>${t.cols.build}</dt><dd>${s.build}</dd>
        <dt>${t.cols.agree}</dt><dd>${s.agree}</dd>
      </dl>
    </li>`).join("")}
  </ol>`);

  const notes = sheet(`
  <div class="plan-notes">
    <p class="big-note">${t.noDates}</p>
    <p>${t.uaePass}</p>
    <p><a class="button on-night" href="${href("limits")}">${t.next}</a></p>
  </div>`, { ground: "night", cls: "plan-end" });

  return { title: t.title, description: t.description, body: head + notes };
}
