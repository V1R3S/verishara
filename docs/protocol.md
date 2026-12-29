# The Verishara protocol

> **Student concept. Not an official service.**
> **This is a simulation that runs inside one browser. It is not a secure product.**
> The "police system", the "hub", the "phone" and "UAE Pass" on this page are all small JavaScript modules
> in [`src/protocol`](../src/protocol). They show how the idea would decide. They do not prove it is safe to deploy.

Verishara never judges a voice. It answers one question: **did an approved authority really start this call?**

- [The event](#the-event)
- [The checks, in order](#the-checks-in-order)
- [What the phone shows](#what-the-phone-shows)
- [What is stored, and for how long](#what-is-stored-and-for-how-long)
- [Identity Check between two people](#identity-check-between-two-people)
- [Five attacks the demo lets you try](#five-attacks-the-demo-lets-you-try)
- [Open questions](#open-questions)
- [The code](#the-code)

## The event

When an officer calls a citizen through the police calling system, the system writes a small event and signs it.

```json
{
  "id": "0b0f6c1e-5a3d-4f6e-9c1b-7d2a90e41c55",
  "type": "call.started",
  "authority": "dubai-police",
  "callerLine": "+971 4 000 0901",
  "calledNumber": "+971 50 000 0000",
  "issuedAt": "2027-01-30T09:41:07.000Z",
  "expiresAt": "2027-01-30T09:42:07.000Z",
  "signature": "q2vXr0c8…Jw9dZk1A"
}
```

All phone numbers in this project are made up.

| Field | What it is |
|---|---|
| `id` | A random identifier (UUID). Used once, then refused. |
| `type` | `call.started` or `call.ended`. |
| `authority` | Who is sending: a name on the hub's approved list. |
| `callerLine` | The line the call is made from. It must be one of that authority's registered lines. |
| `calledNumber` | The citizen's number. |
| `issuedAt` | When the event was written (ISO 8601, UTC). |
| `expiresAt` | The latest moment the hub will accept it: 60 seconds after `issuedAt`. |
| `signature` | ECDSA P-256 with SHA-256 over the seven fields above, 64 bytes, written as base64url. |

**What exactly is signed.** The seven fields are put in a list, in the order of the table, and written as JSON:
`["0b0f…","call.started","dubai-police","+971 4 000 0901","+971 50 000 0000","2027-…07.000Z","2027-…07.000Z"]`.
The bytes of that text (UTF-8) are signed. A list in a fixed order is used, not an object, so that both sides
always build the same bytes. Changing one letter of any field breaks the signature
([test: "changing any single signed field breaks the seal"](../test/protocol.test.js)).

Signing uses the browser's Web Crypto API (`crypto.subtle`). The demo creates a fresh key pair every time the page
loads. The private key is created as non-extractable and is never written anywhere. **No private key is stored in this repository.**

## The checks, in order

`hubDecision(hub, event, now)` in [`hub.js`](../src/protocol/hub.js). The first check that fails ends it.

| # | Refused as | The question |
|---|---|---|
| 1 | `malformed` | Is it shaped like an event: all eight fields, a known type, readable times? |
| 2 | `unknown-authority` | Is the sender on the approved list? |
| 3 | `bad-signature` | Does the signature match the sender's public key and these exact seven fields? |
| 4 | `wrong-line` | Is `callerLine` one of this authority's registered lines? (A bank must not vouch for a police line.) |
| 5 | `not-yet-valid` | Is `issuedAt` in the future, by more than 5 seconds of clock slack? |
| 6 | `expired` | Has `expiresAt` passed? |
| 7 | `replayed` | Has this `id` been used already? |

If all pass:

- `call.started`: the hub records `{ id, authority, callerLine, calledNumber }` as a call happening now.
- `call.ended`: the hub deletes the record of that call at once.

The signature is checked before the line and the times on purpose: nothing an unknown sender writes is believed, not even the clock.

## What the phone shows

While it rings, the phone asks the hub one thing: *this caller line is calling my number. Is it proven?*
`hubLookup` answers with two facts: `proven` (an accepted event matches this exact call) and `officialLine`
(the caller's number is a registered line of an approved authority).

`phoneState` in [`phone.js`](../src/protocol/phone.js) turns that into the lens. Read the table from the top; the first row that fits wins.

| Hub reached? | Friend check | An event matches this call | Caller's number is an official line | The lens | The words |
|---|---|---|---|---|---|
| any | in progress | any | any | **AMBER** | Checking… |
| **no** | any | unknown | unknown | **AMBER** | Cannot check right now. |
| yes | proven | any | any | **GREEN** | Ahmed proved it's him with UAE Pass. |
| yes | none | **yes** | yes | **GREEN** | Dubai Police is on this call. |
| yes | none | no | **yes** | **RED** | This number says police. The police are not calling you. |
| yes | none or failed | no | no | **UNLIT** | Not verified. Real police calls always turn green. |

Three properties the tests hold the code to:

- **An outage is never red.** If the hub cannot be reached the lens is amber, whatever else is true.
- **Red needs an answer from the hub.** Red is only shown for an official line that the hub answered about and found no event for.
- **Green is never guessed.** Green needs an accepted event that matches this caller line *and* this called number, or a checked proof from a friend.

Every state also has its own shape and its own words, so the lens reads without colour.

## What is stored, and for how long

| Where | What | Until |
|---|---|---|
| Hub, calls happening now | `id`, `authority`, `callerLine`, `calledNumber` | `call.ended` arrives. If it never arrives, 2 hours at most. |
| Hub, used ids | The `id` only, no phone numbers | Just after the event's `expiresAt` (65 seconds). After that the event would be refused as `expired` anyway. |
| Hub, approved authorities | Name, public key, registered lines | Until the authority is removed. |
| Phone | Nothing | The answer is used for the lens and thrown away. |
| Anywhere | Call audio, voice, names of citizens | **Never.** The hub does not see or hear the call. |

There is no call history. The demo shows the capsule being swept away when the call ends.

## Identity Check between two people

A friend calls from a new number. The lens is unlit. The citizen presses **Identity Check**.

1. The citizen's phone makes a challenge: a random nonce, both numbers, and a two-minute time limit. The lens goes amber.
2. The friend confirms on his own phone. In the idea, that is his own UAE Pass. In the demo, a stand-in key signs the challenge.
3. The citizen's phone checks the answer: the same nonce, not expired, a known identity, a valid signature.
4. Only then the lens turns green, and the name shown comes from the identity service, never from what the caller typed or said.

[`identity.js`](../src/protocol/identity.js). **This stand-in is not UAE Pass and does not talk to UAE Pass.** It shows the shape of the step:
a fresh question, answered on the friend's own device, checked before anything turns green.

## Five attacks the demo lets you try

Each switch in the demo changes what is really sent through the functions above. Nothing is faked for the picture.

| Attack | What happens | What stopped it |
|---|---|---|
| Change one letter of the event after it was signed | `bad-signature`. The lens does not turn green; the call shows red, because a police number is ringing with no accepted event. | The signature covers every field. |
| Send an old event again | `replayed` if its id was already used, or `expired` if it is too old. | The hub remembers used ids until they expire. |
| Send an event from an authority that is not approved | `unknown-authority`. | Only public keys on the approved list are believed. |
| Take the hub offline | Amber: "Cannot check right now." Never red, never green. | The first rule of `phoneState`. |
| A real officer calls from his personal phone | Unlit, although he is real. | **Nothing. This is a known limit.** It is why officers must always use the system. |

## Open questions

I do not have answers to these. A real design would need them before anything else.

1. **How does the hub find the citizen's phone?** In the demo the phone simply asks the hub. In reality the phone would need a way
   to ask (or be told) within a second or two of the first ring, on a mobile network, without an app being open. Push notifications,
   the operator's network, or the phone's own call screen service are candidates, and each needs someone's agreement.
2. **How do authorities get their keys, and lose them?** Who runs the approved list, who checks a new authority, how a stolen key is
   revoked within minutes, and how keys are rotated. The whole idea is only as strong as that list.
3. **The privacy of who the police are calling.** The event carries the citizen's number. Whoever runs the hub can see that an authority
   called that number at that time, even though the record is deleted after the call. Sending a hash of the number instead is not enough
   by itself, because phone numbers are few enough to guess. This needs law and design together, not only code.
4. **Abroad, and without internet.** A citizen who is roaming or has no data connection cannot reach the hub. The phone must then show amber
   or unlit, never green. Whether "no signal, no police" is still a fair rule for that person is an open question.
5. **Caller ID is not trustworthy.** The red state depends on the phone knowing the caller's displayed number. A scammer who shows an
   unknown number gets unlit, not red. That is by design, but it means red will be rarer than unlit.
6. **Calls that are transferred, forwarded or conferenced.** The event names one line and one number. Real calling systems are messier.
7. **A compromised authority system.** If an approved authority's calling system is taken over, it can sign true-looking events.
   The hub cannot tell. Monitoring and revocation would have to catch it.
8. **A fake hub or a fake phone screen.** A scam app could draw its own green lens. The signal has to live somewhere an app cannot imitate,
   which is one reason stage 3 needs phone makers.
9. **Messaging apps.** Calls inside messaging apps never reach the phone's call screen. They are outside the first version.
10. **People without smartphones.** A landline or a basic phone has no lens at all.
11. **UAE Pass for person-to-person checks.** Whether UAE Pass would offer such a step, and what the friend would have to see and approve,
    is for UAE Pass to decide. The demo only imitates the flow.
12. **Denial of service.** If the hub is knocked offline, every phone shows amber. That is safe, but it also removes the green, and
    scammers might time their calls for it.

## The code

| File | What it does |
|---|---|
| [`event.js`](../src/protocol/event.js) | `createEvent`, the fixed order of signed fields, `isWellFormed` |
| [`sign.js`](../src/protocol/sign.js) | `generateKeyPair`, `signEvent`, `verifyEvent` (ECDSA P-256, Web Crypto) |
| [`hub.js`](../src/protocol/hub.js) | `createHub`, `hubDecision` (the seven checks), `hubLookup`, `forget` |
| [`identity.js`](../src/protocol/identity.js) | `createChallenge`, `answerChallenge`, `verifyProof` (the stand-in for UAE Pass) |
| [`phone.js`](../src/protocol/phone.js) | `phoneState`: the decision table above, as one function |
| [`test/protocol.test.js`](../test/protocol.test.js) | 21 tests, run with `npm test` and in GitHub Actions before every deploy |

The modules are pure: they hold no page code and no clock. The time is passed in, and the hub is a plain object
that each function returns a new copy of. That is what makes every row of the tables above testable.
