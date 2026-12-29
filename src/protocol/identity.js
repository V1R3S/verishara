// Identity Check between two people. In the real idea this is UAE Pass. Here it is a small stand-in:
// an identity service that knows each person's public key, and a proof the friend signs on his own phone.
// It shows the shape of the idea. It is NOT UAE Pass, and it does not talk to UAE Pass.

import { signText, verifyText } from "./sign.js";

export const CHALLENGE_SECONDS = 120;

/** The citizen's phone asks: "prove who you are, for this call, right now." The nonce makes every question different. */
export function createChallenge({ callerNumber, calledNumber, now, nonce }) {
  return {
    nonce: nonce ?? crypto.randomUUID(),
    callerNumber,
    calledNumber,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + CHALLENGE_SECONDS * 1000).toISOString(),
  };
}

const challengeText = (c, identityId) => JSON.stringify([c.nonce, c.callerNumber, c.calledNumber, c.issuedAt, c.expiresAt, identityId]);

/** The friend confirms on his own phone: his identity key signs the challenge. */
export async function answerChallenge(challenge, identityId, privateKey) {
  return { challenge, identityId, signature: await signText(challengeText(challenge, identityId), privateKey) };
}

/**
 * The citizen's phone checks the answer.
 * @param {object} registry  what the identity service knows: { "784-...": { name: "Ahmed", publicKey } }
 * @returns {Promise<{ ok: boolean, reason: string, name: string|null }>}  the name comes from the registry, never from the caller
 */
export async function verifyProof(proof, expected, registry, now) {
  const fail = (reason) => ({ ok: false, reason, name: null });
  if (!proof || !proof.challenge || typeof proof.signature !== "string") return fail("malformed");
  if (proof.challenge.nonce !== expected.nonce) return fail("wrong-challenge");
  if (Date.parse(proof.challenge.expiresAt) <= now) return fail("expired");
  const person = registry[proof.identityId];
  if (!person) return fail("unknown-identity");
  if (!(await verifyText(challengeText(proof.challenge, proof.identityId), proof.signature, person.publicKey))) return fail("bad-signature");
  return { ok: true, reason: "proven", name: person.name };
}
