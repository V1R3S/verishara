// The hub. It decides whether to accept an event, remembers calls only while they last,
// and answers one question from a phone: "is this call proven?"
//
// The hub is a plain object, and every function returns a NEW hub instead of changing the old one.
// That makes each decision easy to test and easy to explain.

import { isWellFormed } from "./event.js";
import { verifyEvent } from "./sign.js";

export const CLOCK_SLACK_MS = 5_000; // two honest clocks may disagree by a few seconds
export const MAX_CALL_MS = 2 * 60 * 60 * 1000; // a record never outlives this, even if "call ended" is lost

/**
 * @param {object} authorities  the approved senders: { "dubai-police": { publicKey, lines: ["+971 4 000 0901"] } }
 */
export function createHub(authorities = {}) {
  return {
    authorities,
    active: [], // calls happening now: { id, authority, callerLine, calledNumber, until }
    used: {}, // ids already seen: { id: time after which it would be refused as too old anyway }
  };
}

/**
 * The hub's decision about one event. The checks run in this order, and the first that fails ends it.
 *   1. malformed           it is not shaped like an event
 *   2. unknown-authority   the sender is not on the approved list
 *   3. bad-signature       the seal does not match: something was changed, or the wrong key signed it
 *   4. wrong-line          the sender is approved, but this caller line is not one of its lines
 *   5. not-yet-valid       it claims to be from the future
 *   6. expired             it is too old
 *   7. replayed            this exact event was already used
 * @returns {Promise<{ accepted: boolean, reason: string, hub: object }>}
 */
export async function hubDecision(hub, event, now) {
  hub = forget(hub, now);
  const refuse = (reason) => ({ accepted: false, reason, hub });

  if (!isWellFormed(event)) return refuse("malformed");
  const sender = hub.authorities[event.authority];
  if (!sender) return refuse("unknown-authority");
  if (!(await verifyEvent(event, sender.publicKey))) return refuse("bad-signature");
  if (!sender.lines.includes(event.callerLine)) return refuse("wrong-line");
  if (Date.parse(event.issuedAt) > now + CLOCK_SLACK_MS) return refuse("not-yet-valid");
  if (Date.parse(event.expiresAt) <= now) return refuse("expired");
  if (event.id in hub.used) return refuse("replayed");

  const used = { ...hub.used, [event.id]: Date.parse(event.expiresAt) + CLOCK_SLACK_MS };
  const sameCall = (call) => call.authority === event.authority && call.callerLine === event.callerLine && call.calledNumber === event.calledNumber;

  if (event.type === "call.ended") {
    // The call is over: the record is deleted at once.
    return { accepted: true, reason: "call-ended", hub: { ...hub, used, active: hub.active.filter((call) => !sameCall(call)) } };
  }
  const record = { id: event.id, authority: event.authority, callerLine: event.callerLine, calledNumber: event.calledNumber, until: now + MAX_CALL_MS };
  return { accepted: true, reason: "call-started", hub: { ...hub, used, active: [...hub.active.filter((call) => !sameCall(call)), record] } };
}

/**
 * What a phone asks while it rings: "this line is calling this number. Is it proven?"
 * @returns {{ proven: boolean, officialLine: boolean, authority: string|null }}
 *   proven        an accepted "call started" event matches this exact call
 *   officialLine  the caller's number is a registered line of an approved authority
 */
export function hubLookup(hub, { callerLine, calledNumber }, now) {
  hub = forget(hub, now);
  const match = hub.active.find((call) => call.callerLine === callerLine && call.calledNumber === calledNumber);
  const owner = Object.keys(hub.authorities).find((name) => hub.authorities[name].lines.includes(callerLine)) ?? null;
  return { proven: Boolean(match), officialLine: owner !== null, authority: match ? match.authority : owner };
}

// Throw away what is no longer needed: records past their limit, and used ids that would be refused as expired anyway.
export function forget(hub, now) {
  const active = hub.active.filter((call) => call.until > now);
  const used = Object.fromEntries(Object.entries(hub.used).filter(([, until]) => until > now));
  if (active.length === hub.active.length && Object.keys(used).length === Object.keys(hub.used).length) return hub;
  return { ...hub, active, used };
}
