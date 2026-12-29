// The event: the small message an authority's calling system sends to the hub.
// Pure functions. No page code, no clock of their own: the caller passes the time in.

export const TYPES = ["call.started", "call.ended"];
export const FRESH_SECONDS = 60; // how long an event may take to reach the hub

// The seven fields that are signed, always in this order.
export const SIGNED_FIELDS = ["id", "type", "authority", "callerLine", "calledNumber", "issuedAt", "expiresAt"];

/**
 * Write a new, unsigned event.
 * @param {object} o
 * @param {"call.started"|"call.ended"} o.type
 * @param {string} o.authority     who is sending, for example "dubai-police"
 * @param {string} o.callerLine    the line the call is made from
 * @param {string} o.calledNumber  the citizen's number
 * @param {number} o.now           the time, in milliseconds
 * @param {number} [o.freshSeconds]
 * @param {string} [o.id]          only tests pass this; normally a random one is made
 */
export function createEvent({ type, authority, callerLine, calledNumber, now, freshSeconds = FRESH_SECONDS, id }) {
  if (!TYPES.includes(type)) throw new Error(`unknown event type: ${type}`);
  return {
    id: id ?? crypto.randomUUID(),
    type,
    authority,
    callerLine,
    calledNumber,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + freshSeconds * 1000).toISOString(),
  };
}

// The exact bytes that are signed and checked. Both sides must build them the same way,
// so the fields are written as a list in a fixed order, never as an object.
export function canonicalBytes(event) {
  return new TextEncoder().encode(JSON.stringify(SIGNED_FIELDS.map((field) => event[field])));
}

// Is this shaped like an event at all? The first check the hub makes.
export function isWellFormed(event) {
  return Boolean(event) && typeof event === "object" &&
    [...SIGNED_FIELDS, "signature"].every((field) => typeof event[field] === "string" && event[field].length > 0) &&
    TYPES.includes(event.type) &&
    !Number.isNaN(Date.parse(event.issuedAt)) && !Number.isNaN(Date.parse(event.expiresAt));
}
