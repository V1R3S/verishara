// Tests for the logic of the demo. Run them with:  npm test
// Each test tells one small story: who sends what, and what the phone must show.
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  createEvent, generateKeyPair, signEvent, verifyEvent,
  createHub, hubDecision, hubLookup, phoneState,
  createChallenge, answerChallenge, verifyProof, MAX_CALL_MS,
} from "../src/protocol/index.js";

// Obviously made-up numbers.
const POLICE_LINE = "+971 4 000 0901";
const CITIZEN = "+971 50 000 0000";
const STRANGER = "+971 55 000 0003";
const AHMED_NEW = "+971 52 000 0004";
const NOW = Date.parse("2027-01-30T09:41:07Z");

// A small world: one approved authority with one line, and a hub that knows its public key.
async function world() {
  const police = await generateKeyPair();
  const hub = createHub({ "dubai-police": { publicKey: police.publicKey, lines: [POLICE_LINE] } });
  const started = (over = {}) => signEvent(createEvent({ type: "call.started", authority: "dubai-police", callerLine: POLICE_LINE, calledNumber: CITIZEN, now: NOW, ...over }), police.privateKey);
  return { police, hub, started };
}
const ring = (hub, callerLine, at = NOW) => phoneState({ hubAnswer: hubLookup(hub, { callerLine, calledNumber: CITIZEN }, at) });

test("a valid event gives green", async () => {
  const { hub, started } = await world();
  const decision = await hubDecision(hub, await started(), NOW + 300);
  assert.equal(decision.accepted, true);
  assert.deepEqual(ring(decision.hub, POLICE_LINE), { state: "green", message: "official-proven" });
});

test("an event changed by one letter after signing is refused, and the lens does not turn green", async () => {
  const { hub, started } = await world();
  const event = await started();
  const changed = { ...event, calledNumber: event.calledNumber.replace(/0$/, "1") };
  const decision = await hubDecision(hub, changed, NOW + 300);
  assert.equal(decision.accepted, false);
  assert.equal(decision.reason, "bad-signature");
  assert.notEqual(ring(decision.hub, POLICE_LINE).state, "green");
});

test("changing any single signed field breaks the seal", async () => {
  const { police, started } = await world();
  const event = await started();
  assert.equal(await verifyEvent(event, police.publicKey), true);
  for (const field of ["id", "type", "authority", "callerLine", "calledNumber", "issuedAt", "expiresAt"]) {
    const changed = { ...event, [field]: event[field].slice(0, -1) + (event[field].endsWith("x") ? "y" : "x") };
    assert.equal(await verifyEvent(changed, police.publicKey), false, `${field} could be changed without breaking the seal`);
  }
});

test("an expired event is refused", async () => {
  const { hub, started } = await world();
  const decision = await hubDecision(hub, await started(), NOW + 61_000);
  assert.equal(decision.accepted, false);
  assert.equal(decision.reason, "expired");
});

test("an event from the future is refused", async () => {
  const { hub, started } = await world();
  const decision = await hubDecision(hub, await started({ now: NOW + 60_000 }), NOW);
  assert.equal(decision.reason, "not-yet-valid");
});

test("a repeated event is refused", async () => {
  const { hub, started } = await world();
  const event = await started();
  const first = await hubDecision(hub, event, NOW + 300);
  const second = await hubDecision(first.hub, event, NOW + 5_000);
  assert.equal(first.accepted, true);
  assert.equal(second.accepted, false);
  assert.equal(second.reason, "replayed");
});

test("an old event sent again after the call ended does not bring the green back", async () => {
  const { police, hub, started } = await world();
  const event = await started();
  let state = (await hubDecision(hub, event, NOW + 300)).hub;
  const ended = await signEvent(createEvent({ type: "call.ended", authority: "dubai-police", callerLine: POLICE_LINE, calledNumber: CITIZEN, now: NOW + 20_000 }), police.privateKey);
  state = (await hubDecision(state, ended, NOW + 20_300)).hub;
  const replay = await hubDecision(state, event, NOW + 30_000);
  assert.equal(replay.accepted, false);
  assert.equal(ring(replay.hub, POLICE_LINE, NOW + 30_000).state, "red"); // a police number with no live event
  const muchLater = await hubDecision(replay.hub, event, NOW + 600_000);
  assert.equal(muchLater.reason, "expired");
});

test("an event from an authority that is not approved is refused", async () => {
  const { hub } = await world();
  const impostor = await generateKeyPair();
  const event = await signEvent(createEvent({ type: "call.started", authority: "ministry-of-nothing", callerLine: POLICE_LINE, calledNumber: CITIZEN, now: NOW }), impostor.privateKey);
  const decision = await hubDecision(hub, event, NOW + 300);
  assert.equal(decision.accepted, false);
  assert.equal(decision.reason, "unknown-authority");
});

test("a stranger who signs with his own key under a real authority's name is refused", async () => {
  const { hub } = await world();
  const impostor = await generateKeyPair();
  const event = await signEvent(createEvent({ type: "call.started", authority: "dubai-police", callerLine: POLICE_LINE, calledNumber: CITIZEN, now: NOW }), impostor.privateKey);
  assert.equal((await hubDecision(hub, event, NOW + 300)).reason, "bad-signature");
});

test("an approved authority cannot vouch for a line that is not its own", async () => {
  const { police, hub } = await world();
  const bank = await generateKeyPair();
  const bigger = createHub({ ...hub.authorities, "some-bank": { publicKey: bank.publicKey, lines: ["+971 4 000 0555"] } });
  const event = await signEvent(createEvent({ type: "call.started", authority: "some-bank", callerLine: POLICE_LINE, calledNumber: CITIZEN, now: NOW }), bank.privateKey);
  assert.equal((await hubDecision(bigger, event, NOW + 300)).reason, "wrong-line");
  assert.ok(police);
});

test("something that is not an event is refused as malformed", async () => {
  const { hub } = await world();
  for (const junk of [null, "hello", {}, { id: "1", type: "call.started" }]) {
    assert.equal((await hubDecision(hub, junk, NOW)).reason, "malformed");
  }
});

test("a police number with no event gives red", async () => {
  const { hub } = await world();
  assert.deepEqual(ring(hub, POLICE_LINE), { state: "red", message: "not-police" });
});

test("an event for one citizen does not turn another citizen's phone green", async () => {
  const { hub, started } = await world();
  const decision = await hubDecision(hub, await started({ calledNumber: "+971 50 000 0099" }), NOW + 300);
  assert.equal(ring(decision.hub, POLICE_LINE).state, "red");
});

test("an unknown number gives unlit", async () => {
  const { hub } = await world();
  assert.deepEqual(ring(hub, STRANGER), { state: "unlit", message: "not-verified" });
});

test("a real officer on a personal phone stays unlit: the known limit", async () => {
  const { hub } = await world();
  const personalPhone = "+971 56 000 0005"; // no event was sent, and the line is not an official one
  assert.equal(ring(hub, personalPhone).state, "unlit");
});

test("hub offline gives amber, never red and never green", async () => {
  for (const friend of ["none", "proven", "failed"]) {
    const shown = phoneState({ hubAnswer: null, friend });
    assert.equal(shown.state, "amber");
    assert.equal(shown.message, "cannot-check");
  }
});

test("when the call ends the record is deleted", async () => {
  const { police, hub, started } = await world();
  let state = (await hubDecision(hub, await started(), NOW + 300)).hub;
  assert.equal(state.active.length, 1);
  const ended = await signEvent(createEvent({ type: "call.ended", authority: "dubai-police", callerLine: POLICE_LINE, calledNumber: CITIZEN, now: NOW + 9_000 }), police.privateKey);
  state = (await hubDecision(state, ended, NOW + 9_300)).hub;
  assert.equal(state.active.length, 0);
});

test("a record never outlives the longest allowed call, even if 'call ended' is lost", async () => {
  const { hub, started } = await world();
  const state = (await hubDecision(hub, await started(), NOW + 300)).hub;
  assert.equal(hubLookup(state, { callerLine: POLICE_LINE, calledNumber: CITIZEN }, NOW + MAX_CALL_MS + 1_000).proven, false);
});

test("a friend gives green only after proof", async () => {
  const { hub } = await world();
  const ahmed = await generateKeyPair();
  const registry = { "id-ahmed": { name: "Ahmed", publicKey: ahmed.publicKey } };
  const hubAnswer = hubLookup(hub, { callerLine: AHMED_NEW, calledNumber: CITIZEN }, NOW);

  // Before anything: unlit.
  assert.equal(phoneState({ hubAnswer }).state, "unlit");
  // The citizen presses Identity Check: amber while Ahmed confirms.
  const challenge = createChallenge({ callerNumber: AHMED_NEW, calledNumber: CITIZEN, now: NOW });
  assert.deepEqual(phoneState({ hubAnswer, friend: "checking" }), { state: "amber", message: "checking" });
  // Ahmed confirms on his own phone, and the proof checks out: green, with the name from the registry.
  const proof = await answerChallenge(challenge, "id-ahmed", ahmed.privateKey);
  const result = await verifyProof(proof, challenge, registry, NOW + 4_000);
  assert.deepEqual(result, { ok: true, reason: "proven", name: "Ahmed" });
  assert.deepEqual(phoneState({ hubAnswer, friend: "proven" }), { state: "green", message: "friend-proven" });
});

test("someone else cannot answer Ahmed's Identity Check", async () => {
  const ahmed = await generateKeyPair();
  const thief = await generateKeyPair();
  const registry = { "id-ahmed": { name: "Ahmed", publicKey: ahmed.publicKey } };
  const challenge = createChallenge({ callerNumber: AHMED_NEW, calledNumber: CITIZEN, now: NOW });
  const forged = await answerChallenge(challenge, "id-ahmed", thief.privateKey);
  assert.equal((await verifyProof(forged, challenge, registry, NOW + 1_000)).reason, "bad-signature");
  // An old answer to an earlier question is no use either.
  const earlier = createChallenge({ callerNumber: AHMED_NEW, calledNumber: CITIZEN, now: NOW - 500_000 });
  const stale = await answerChallenge(earlier, "id-ahmed", ahmed.privateKey);
  assert.equal((await verifyProof(stale, challenge, registry, NOW)).reason, "wrong-challenge");
  assert.equal((await verifyProof(stale, earlier, registry, NOW)).reason, "expired");
  assert.equal(phoneState({ hubAnswer: { proven: false, officialLine: false }, friend: "failed" }).state, "unlit");
});

test("red is only ever shown for an official line that the hub answered about", () => {
  const answers = [null, { proven: false, officialLine: false }, { proven: true, officialLine: true }, { proven: false, officialLine: true }];
  for (const hubAnswer of answers) for (const friend of ["none", "checking", "proven", "failed"]) {
    const { state } = phoneState({ hubAnswer, friend });
    if (state === "red") assert.ok(hubAnswer && hubAnswer.officialLine && !hubAnswer.proven);
  }
});
