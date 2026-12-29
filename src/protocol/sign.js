// Signing and checking, with ECDSA on the P-256 curve through the Web Crypto API.
// The same code runs in the browser and in Node. Keys are made fresh each time and never saved.

import { canonicalBytes } from "./event.js";

const ECDSA = { name: "ECDSA", namedCurve: "P-256" };
const SIGNING = { name: "ECDSA", hash: "SHA-256" };

// A new key pair. The private key cannot be exported: it stays inside the browser's crypto store.
export function generateKeyPair() {
  return crypto.subtle.generateKey(ECDSA, false, ["sign", "verify"]);
}

/** Sign an event: returns a copy with a `signature` field (64 bytes, written as base64url). */
export async function signEvent(event, privateKey) {
  const signature = await crypto.subtle.sign(SIGNING, privateKey, canonicalBytes(event));
  return { ...event, signature: toBase64Url(signature) };
}

/** Check an event's signature against a public key. True only if not one byte was changed. */
export async function verifyEvent(signedEvent, publicKey) {
  try {
    return await crypto.subtle.verify(SIGNING, publicKey, fromBase64Url(signedEvent.signature), canonicalBytes(signedEvent));
  } catch {
    return false; // a signature that is not even valid base64 is simply not valid
  }
}

// Sign and check any short text (used for the friend's identity proof).
export async function signText(text, privateKey) {
  return toBase64Url(await crypto.subtle.sign(SIGNING, privateKey, new TextEncoder().encode(text)));
}
export async function verifyText(text, signature, publicKey) {
  try {
    return await crypto.subtle.verify(SIGNING, publicKey, fromBase64Url(signature), new TextEncoder().encode(text));
  } catch {
    return false;
  }
}

export function toBase64Url(buffer) {
  let text = "";
  for (const byte of new Uint8Array(buffer)) text += String.fromCharCode(byte);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function fromBase64Url(text) {
  const plain = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(plain, (char) => char.charCodeAt(0));
}
