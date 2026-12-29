// The stories of the demo: four calls and five attacks.
// Each story sends REAL events through the functions in src/protocol and shows what comes back.
// Nothing here chooses the colour of the lens: phoneState() does, every time.
import * as P from "../protocol/index.js";

// Obviously made-up numbers.
export const NUM = {
  police: "+971 4 000 0901",
  citizen: "+971 50 000 0000",
  neighbour: "+971 50 000 0001", // one digit away from the citizen: the letter the scammer changes
  stranger: "+971 55 000 0003",
  ahmed: "+971 52 000 0004",
  personal: "+971 56 000 0005",
};

/** Keys are made fresh in the browser each time the page loads. No private key is ever stored. */
export async function createWorld(words) {
  const [police, rogue, ahmed] = await Promise.all([P.generateKeyPair(), P.generateKeyPair(), P.generateKeyPair()]);
  const authorities = { "dubai-police": { publicKey: police.publicKey, lines: [NUM.police] } };
  return {
    police, rogue, ahmed, authorities,
    registry: { "id-ahmed": { name: words.demo.phone.ahmed, publicKey: ahmed.publicKey } }, // the stand-in identity service
    hub: P.createHub(authorities),
    hubOnline: true,
  };
}

// What the phone does while it rings: ask the hub (if it can be reached), then let phoneState decide.
function look(world, callerLine, friend = "none") {
  const hubAnswer = world.hubOnline ? P.hubLookup(world.hub, { callerLine, calledNumber: NUM.citizen }, Date.now()) : null;
  return P.phoneState({ hubAnswer, friend });
}
const policeEvent = (world, type, over = {}) =>
  P.signEvent(P.createEvent({ type, authority: "dubai-police", callerLine: NUM.police, calledNumber: NUM.citizen, now: Date.now(), ...over }), world.police.privateKey);

// The phone asks the hub, and the hub answers: one capsule there and back.
async function ask(s) {
  s.log("ask");
  s.exchange.wire("tell", "");
  await s.exchange.send("tell", "plain", { reverse: true, ms: 700 });
  await s.exchange.send("tell", "plain", { ms: 700 });
}

// The safe way out. It never dials anything.
function wayOut(s, again) {
  return {
    label: s.words.phone.hangup901,
    run() {
      s.halt();
      s.phone.end(true);
      s.log("hangup");
      s.phone.actions({ label: s.words.phone.again, run: again });
    },
  };
}

export const stories = {
  // 1. A real officer. A signed event leaves the police system, the hub checks the seal, the lens turns green by itself.
  async call1(s, world, again) {
    s.exchange.caller("officer");
    s.phone.ring(s.words.phone.police, NUM.police);
    s.log("ring", { name: s.words.phone.police, number: NUM.police });
    s.exchange.wire("call", "");
    await s.wait(600);
    s.path(1, "good");
    await s.wait(500);
    s.log("dial");
    s.exchange.wire("dial", "live");
    await s.wait(600);
    const event = await policeEvent(world, "call.started");
    s.showEvent(event);
    s.log("signed");
    s.exchange.wire("event", "");
    await s.exchange.send("event", "sealed");
    const decision = await P.hubDecision(world.hub, event, Date.now());
    world.hub = decision.hub;
    s.showEvent(event, { decision });
    if (!decision.accepted) { s.log("refused", { reason: s.words.reasons[decision.reason] }, "bad"); return; }
    s.exchange.hubLens("green");
    s.exchange.held(true);
    s.exchange.wire("event", "live");
    s.log("hubOk", {}, "good");
    s.path(2, "good");
    await s.wait(900);
    s.log("told");
    s.exchange.wire("tell", "live");
    await s.exchange.send("tell", "sealed");
    s.phone.lens(look(world, NUM.police));
    s.phone.answer();
    s.log("green", {}, "good");
    s.verdict("call1");
    s.phone.actions({
      label: s.words.phone.end,
      async run() {
        // The call ends: a signed "call ended" event makes the hub delete the record.
        s.halt();
        s.phone.end(false);
        s.phone.actions();
        s.log("ended");
        const ended = await policeEvent(world, "call.ended");
        await s.exchange.send("event", "sealed");
        world.hub = (await P.hubDecision(world.hub, ended, Date.now())).hub;
        await s.exchange.sweep();
        s.exchange.hubLens("unlit");
        s.exchange.wire("event", "idle");
        s.exchange.wire("tell", "idle");
        s.log("swept", {}, "good");
        s.phone.actions({ label: s.words.phone.again, run: again });
      },
    });
    await s.phone.say(s.words.captions.call1);
  },

  // 2. A scammer with a faked police number. The same name and number as call 1. No event: red by itself.
  async call2(s, world, again) {
    s.exchange.caller("scammer", { fake: true });
    s.exchange.off("system");
    s.phone.ring(s.words.phone.police, NUM.police);
    s.log("ring", { name: s.words.phone.police, number: NUM.police });
    s.exchange.wire("call", "bad");
    await s.wait(600);
    s.path(1, "bad");
    await s.wait(900);
    await ask(s);
    s.log("noEvent");
    s.path(2, "bad");
    await s.wait(900);
    s.phone.lens(look(world, NUM.police));
    s.phone.answer();
    s.log("red", {}, "bad");
    s.verdict("call2");
    s.phone.actions(wayOut(s, again));
    await s.phone.say(s.words.captions.call2);
  },

  // 3. A stranger on an unknown number who says he is police. Nothing proven: the lens stays unlit.
  async call3(s, world, again) {
    s.exchange.caller("stranger");
    s.exchange.off("system");
    s.phone.ring(s.words.phone.unknown, NUM.stranger);
    s.log("ring", { name: s.words.phone.unknown, number: NUM.stranger });
    s.exchange.wire("call", "");
    await s.wait(600);
    s.path(1, "plain");
    await s.wait(900);
    await ask(s);
    s.log("noEvent");
    s.path(2, "plain");
    await s.wait(900);
    s.phone.lens(look(world, NUM.stranger));
    s.phone.answer();
    s.log("unlit");
    s.verdict("call3");
    s.phone.actions(wayOut(s, again));
    await s.phone.say(s.words.captions.call3);
  },

  // 4. Ahmed with a new number. Unlit, until you press Identity Check and he proves himself on his own phone.
  async call4(s, world, again) {
    s.exchange.caller("ahmed");
    s.exchange.off("system");
    s.exchange.hubLabel(s.words.exchange.idcheck, s.words.exchange.standin);
    s.phone.ring(s.words.phone.ahmedClaim, NUM.ahmed);
    s.log("ring", { name: s.words.phone.unknown, number: NUM.ahmed });
    s.exchange.wire("call", "");
    await s.wait(600);
    s.path(1, "plain");
    await s.wait(700);
    s.path(2, "busy", s.words.path.call4wait);
    s.phone.lens(look(world, NUM.ahmed));
    s.phone.answer();
    s.log("unlit");
    s.phone.actions({
      label: s.words.phone.identity,
      async run() {
        s.halt();
        s.phone.actions();
        // Amber while Ahmed confirms.
        s.phone.lens(look(world, NUM.ahmed, "checking"));
        s.log("pressId");
        const challenge = P.createChallenge({ callerNumber: NUM.ahmed, calledNumber: NUM.citizen, now: Date.now() });
        s.log("challenge");
        await s.exchange.send("call", "plain", { reverse: true });
        s.exchange.confirm("asking");
        await s.wait(1500);
        // On his own phone, Ahmed's identity key signs the fresh question.
        const proof = await P.answerChallenge(challenge, "id-ahmed", world.ahmed.privateKey);
        s.exchange.confirm("done");
        s.log("confirm");
        s.exchange.wire("forge", "");
        await s.exchange.send("forge", "amber");
        const result = await P.verifyProof(proof, challenge, world.registry, Date.now());
        s.exchange.hubLens(result.ok ? "green" : "unlit");
        s.log(result.ok ? "proofOk" : "refused", { reason: s.words.reasons[result.reason] ?? result.reason }, result.ok ? "good" : "bad");
        s.path(2, result.ok ? "good" : "bad", result.ok ? undefined : s.words.reasons[result.reason] ?? result.reason);
        s.exchange.wire("tell", result.ok ? "live" : "");
        await s.exchange.send("tell", "amber");
        s.phone.lens(look(world, NUM.ahmed, result.ok ? "proven" : "failed"));
        if (result.ok) { s.phone.name(result.name); s.log("friendGreen", {}, "good"); } // the name comes from the identity service
        s.verdict("call4");
        s.phone.actions({ label: s.words.phone.end, run() { s.halt(); s.phone.end(false); s.phone.actions({ label: s.words.phone.again, run: again }); } });
        if (result.ok) await s.phone.say(s.words.captions.call4proven);
      },
    }, { label: s.words.phone.hangup, run() { s.halt(); s.phone.end(false); s.phone.actions({ label: s.words.phone.again, run: again }); } });
    await s.phone.say(s.words.captions.call4);
  },

  // ---- Try to fool it.

  // Change one letter in the event after it was signed. The seal fails.
  async tamper(s, world, again) {
    s.exchange.caller("scammer", { fake: true });
    s.path(1, "bad");
    s.log("realFirst");
    // A true event, signed by the police system, for a call to somebody else.
    const real = await policeEvent(world, "call.started", { calledNumber: NUM.neighbour });
    s.showEvent(real);
    await s.wait(1300);
    // The scammer changes one character, so that it names YOUR number.
    const changed = { ...real, calledNumber: NUM.citizen };
    s.log("tampered", { from: NUM.neighbour.slice(-1), to: NUM.citizen.slice(-1) }, "bad");
    s.showEvent(changed, { changed: "calledNumber" });
    await forgedCall(s, world, changed, "broken", again, "tamper", "calledNumber");
  },

  // Send an old event again. The hub rejects it: already used, or too old.
  async replay(s, world, again) {
    s.exchange.caller("scammer", { fake: true });
    // Earlier: a real call to you, which the hub accepted and which then ended. All of it really happens here.
    const earlier = Date.now() - 20_000;
    const old = await policeEvent(world, "call.started", { now: earlier });
    world.hub = (await P.hubDecision(world.hub, old, earlier + 400)).hub;
    world.hub = (await P.hubDecision(world.hub, await policeEvent(world, "call.ended", { now: earlier + 9_000 }), earlier + 9_400)).hub;
    s.path(1, "bad");
    s.log("captured");
    s.showEvent(old);
    await s.wait(1300);
    s.log("replayNow");
    s.exchange.wire("forge", "bad");
    await s.exchange.send("forge", "sealed");
    const now = await P.hubDecision(world.hub, old, Date.now());
    world.hub = now.hub;
    s.exchange.refuse();
    s.showEvent(old, { decision: now });
    s.log("refused", { reason: s.words.reasons[now.reason] }, "bad");
    s.path(2, "bad");
    await s.wait(900);
    s.log("replayLater");
    await s.exchange.send("forge", "sealed");
    const later = await P.hubDecision(world.hub, old, Date.now() + 10 * 60_000); // the hub's clock, ten minutes on
    s.exchange.refuse();
    s.log("refused", { reason: s.words.reasons[later.reason] }, "bad");
    await s.wait(600);
    await spoofedRing(s, world, again, "replay");
  },

  // Send an event from an authority that is not approved.
  async rogue(s, world, again) {
    s.exchange.caller("scammer", { fake: true });
    const authority = "ministry-of-nothing";
    const forged = await P.signEvent(P.createEvent({ type: "call.started", authority, callerLine: NUM.police, calledNumber: NUM.citizen, now: Date.now() }), world.rogue.privateKey);
    s.path(1, "bad");
    s.log("rogueSigned", { authority }, "bad");
    s.showEvent(forged, { changed: "authority" });
    await s.wait(1000);
    await forgedCall(s, world, forged, "plain", again, "rogue", "authority");
  },

  // Take the hub offline. The lens goes amber. It must never go red.
  async offline(s, world, again) {
    world.hubOnline = false;
    s.exchange.caller("officer");
    s.exchange.offline(true);
    s.exchange.hubLens("amber");
    s.path(1, "plain");
    s.log("hubDown", {}, "bad");
    await s.wait(900);
    s.phone.ring(s.words.phone.police, NUM.police);
    s.log("ring", { name: s.words.phone.police, number: NUM.police });
    s.exchange.wire("call", "");
    s.exchange.wire("dial", "live");
    const event = await policeEvent(world, "call.started");
    s.showEvent(event);
    s.exchange.wire("event", "");
    await s.exchange.send("event", "sealed", { until: 0.62 });
    s.log("undelivered");
    s.path(2, "amber");
    await s.wait(700);
    s.phone.lens(look(world, NUM.police));
    s.phone.answer();
    s.log("cannot");
    s.verdict("offline");
    s.phone.actions(wayOut(s, again));
    await s.phone.say(s.words.captions.offline);
  },

  // A real officer calls from his personal phone. Unlit, even though he is real. A known limit, shown honestly.
  async personal(s, world, again) {
    s.exchange.caller("personal");
    s.exchange.off("system");
    s.path(1, "plain");
    s.log("personalDial");
    s.phone.ring(s.words.phone.unknown, NUM.personal);
    s.log("ring", { name: s.words.phone.unknown, number: NUM.personal });
    s.exchange.wire("call", "");
    await s.wait(1100);
    await ask(s);
    s.log("noEvent");
    s.path(2, "plain");
    await s.wait(900);
    s.phone.lens(look(world, NUM.personal));
    s.phone.answer();
    s.log("unlit");
    s.verdict("personal");
    s.phone.actions(wayOut(s, again));
    await s.phone.say(s.words.captions.personal);
  },
};

// A forged or altered event goes to the hub, is refused, and the scammer calls anyway.
async function forgedCall(s, world, event, capsule, again, verdict, changed) {
  s.exchange.wire("forge", "bad");
  await s.exchange.send("forge", capsule);
  const decision = await P.hubDecision(world.hub, event, Date.now());
  world.hub = decision.hub;
  s.showEvent(event, { changed, decision });
  if (decision.accepted) { s.exchange.hubLens("green"); s.exchange.held(true); } else { s.exchange.refuse(); }
  s.log("refused", { reason: s.words.reasons[decision.reason] }, "bad");
  s.path(2, "bad");
  await s.wait(900);
  await spoofedRing(s, world, again, verdict);
}

// The scammer rings, showing the police number. The phone asks the hub and decides.
async function spoofedRing(s, world, again, verdict) {
  s.log("stillRings");
  s.phone.ring(s.words.phone.police, NUM.police);
  s.exchange.wire("call", "bad");
  await s.wait(900);
  await ask(s);
  const shown = look(world, NUM.police);
  s.phone.lens(shown);
  s.phone.answer();
  s.log(shown.state === "red" ? "red" : shown.state === "green" ? "green" : "unlit", {}, shown.state === "green" ? "good" : "bad");
  s.verdict(verdict);
  s.phone.actions(wayOut(s, again));
  await s.phone.say(s.words.captions.call2);
}
