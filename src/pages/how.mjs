// How it works: the architecture diagram, one call in five steps, the signed message, and the phone's decision.

export default function how(h) {
  const { words: w, href, plate, hub, signal, sheet, headline } = h;
  const t = w.how;

  const head = sheet(`
  <div class="split">
    <div class="split-words">
      ${headline("h1", t.h1)}
      <p class="lede">${t.lede}</p>
    </div>
    ${plate("09-architecture", t.plateCaption, { sizes: "(min-width: 900px) 50vw, 94vw", eager: true })}
  </div>`);

  const diagram = sheet(`
  <div class="architecture-head">
    ${headline("h2", t.diagramTitle)}
    <p class="lede">${t.diagramText}</p>
  </div>
  <figure class="plate diagram">${hub()}</figure>
  <p class="caption">${t.diagramCaption}</p>`, { cls: "who-talks", id: "architecture" });

  const steps = sheet(`
  <div class="split steps-head">
    <div class="split-words">${headline("h2", t.stepsTitle)}</div>
    ${plate("05-exchange", t.stepsCaption, { sizes: "(min-width: 900px) 50vw, 94vw" })}
  </div>
  <ol class="steps">
    ${t.steps.map((s, i) => `
    <li class="step"><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${s.head}</h3><p>${s.text}</p></li>`).join("")}
  </ol>`, { ground: "night", cls: "life", id: "steps" });

  // A sample message. The demo creates real ones; this one is only printed. All numbers are made up.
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
  <div class="columns">
    <div>
      ${headline("h2", t.phoneTitle)}
      <ul class="decide">${t.phone.map((p) => `<li>${signal(p.state)}<p><b>${w.states[p.state].name}</b>${p.text}</p></li>`).join("")}</ul>
    </div>
    <div>
      ${headline("h2", t.eventTitle)}
      <p>${t.eventText}</p>
      <figure class="ticket"><div class="ticket-body" lang="en">${event}</div><figcaption>${t.eventNote}</figcaption></figure>
      <p class="protocol-link">${t.protocolLink}</p>
    </div>
  </div>
  <p class="note">${t.stampNote}</p>
  <p><a class="button" href="${href("demo")}">${t.demoButton}</a></p>`, { cls: "event" });

  return { title: t.title, description: t.description, body: head + diagram + steps + ticket };
}
