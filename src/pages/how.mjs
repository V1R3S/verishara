// How it works: the exchange picture, the hub diagram, the life of one call in five steps, and the event itself.

export default function how(h) {
  const { words: w, href, plate, hub, slug, sheet, headline } = h;
  const t = w.how;

  const head = sheet(`
  ${slug()}
  <header class="page-head">
    <p class="kicker">${t.kicker}</p>
    ${headline("h1", t.h1)}
    <p class="lede">${t.lede}</p>
  </header>
  ${plate("05-exchange", t.plateCaption, { figure: "wide", sizes: "(min-width: 1320px) 1180px, 94vw", eager: true })}`);

  const diagram = sheet(`
  <div class="split diagram-split">
    <div class="split-words">
      ${headline("h2", t.diagramTitle)}
      <p>${t.diagramText}</p>
    </div>
    <figure class="plate diagram">${hub()}<figcaption>${t.diagramCaption}</figcaption></figure>
  </div>`, { cls: "who-talks" });

  const steps = sheet(`
  ${headline("h2", t.stepsTitle)}
  <ol class="steps">
    ${t.steps.map((s, i) => `
    <li class="step"><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${s.head}</h3><p>${s.text}</p></li>`).join("")}
  </ol>`, { ground: "night", cls: "life" });

  // The sample event. The demo creates real ones; this one is only printed. All numbers are made up.
  const fields = [
    ["id", "0b0f6c1e-5a3d-4f6e-9c1b-7d2a90e41c55"],
    ["type", "call.started"],
    ["authority", "dubai-police"],
    ["callerLine", "+971 4 000 0901"],
    ["calledNumber", "+971 50 000 0000"],
    ["issuedAt", "2027-01-30T09:41:07.000Z"],
    ["expiresAt", "2027-01-30T09:42:07.000Z"],
    ["signature", "q2vXr0c8…Jw9dZk1A"],
  ];
  const event = `<span class="brace">{</span>` +
    fields.map(([k, v], i) => `<span class="k">"${k}":</span><span class="v${k === "signature" ? " sig" : ""}">"${v}"${i < fields.length - 1 ? "," : ""}</span>`).join("") +
    `<span class="brace">}</span>`;
  const ticket = sheet(`
  <div class="split ticket-split">
    <div>
      ${headline("h2", t.eventTitle)}
      <p>${t.eventText}</p>
      <figure class="ticket"><div class="ticket-body" lang="en">${event}</div><figcaption>${t.eventNote}</figcaption></figure>
    </div>
    <div>
      <h2 class="h3">${t.phoneTitle}</h2>
      <ul class="ticks">${t.phone.map((p) => `<li>${p}</li>`).join("")}</ul>
      <p>${t.protocolLink}</p>
      <p class="note">${t.stampNote}</p>
      <p><a class="button" href="${href("demo")}">${t.demoButton}</a></p>
    </div>
  </div>`, { cls: "event" });

  return { title: t.title, description: t.description, body: head + diagram + steps + ticket };
}
