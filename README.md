<p align="center"><a href="README.ar.md">العربية</a></p>

<p align="center"><img src="art/img/08-long-wire-1600.webp" alt="One long telephone wire strung on poles across an old Gulf town, drawn like a 1960s screen-printed poster. At the left end an officer with a headset sits at a desk. At the right end a grandmother answers her telephone. In the middle a round green signal hangs like a lantern. Below the wire sits a man in a red polka-dot shirt, printed with doubled outlines, with his own red wire tied in a knot" width="100%"></p>

<p align="center"><img src="art/readme/title.en.png" alt="Scam-Ishara. No signal, no police. DeepfakeX Challenge, Digital Identity Protection" width="100%"></p>
<p align="center"><img src="art/readme/title.ar.png" alt="سكام إشارة. لا إشارة؟ ليست الشرطة. تحدي DeepfakeX، حماية الهوية الرقمية" width="100%"></p>

**The problem.** AI can copy an officer's voice, and caller ID can be faked, so people can't tell if a police call is real.

**The idea.** Scam-Ishara puts a signal on the phone's call screen. It never judges the voice. It checks whether the call is proven, and turns green only then.

**The status.** My entry for Dubai Police's DeepfakeX Challenge (Digital Identity Protection track), with a working simulation in the browser. It is a proposal: nobody has agreed to build it.

<p align="center">
  <a href="https://v1r3s.github.io/scam-ishara/"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="https://v1r3s.github.io/scam-ishara/demo/"><b>Demo</b></a> &nbsp;·&nbsp;
  <a href="#architecture"><b>Architecture</b></a> &nbsp;·&nbsp;
  <a href="Scam-Ishara-slides.pdf"><b>Slides</b></a> (<a href="Scam-Ishara-slides-ar.pdf">Arabic</a>) &nbsp;·&nbsp;
  <a href="docs/protocol.md">Protocol</a> &nbsp;·&nbsp;
  <a href="#limitations">Limitations</a>
</p>

<p align="center"><a href="https://v1r3s.github.io/scam-ishara/demo/?call=2"><img src="art/screens/call-2.gif" alt="A moving picture of the demo. A phone shows Dubai Police and a police number. The hub has no message for this call, so the signal turns red by itself: Not the police. Beside the phone, three plain sentences explain why" width="760"></a></p>
<p align="center"><sub>A scammer shows the real police number. The police system never started this call, so the signal turns red by itself.</sub></p>

## Same voice. Same number. Different caller.

<p align="center"><img src="art/img/02-two-callers-1200.webp" alt="Three rooms. Left: an officer with a headset, printed cleanly in dark blue. Middle: a worried grandmother on the telephone, and the wire from her phone splits in two. Right: a man who looks exactly like the officer, but in a red polka-dot shirt with doubled outlines, under a row of theatre masks" width="100%"></p>

| The number can be faked | The voice can be faked |
|---|---|
| In 2022, a woman in the UAE told Khaleej Times that a scammer called her from a real Dubai Police number. [Khaleej Times](https://www.khaleejtimes.com/uae/crime/uae-dh21-million-from-phone-scams-cyber-crimes-recovered-and-returned-to-victims) | In December 2026, police in Calgary, Canada warned of scammers using AI copies of officers' voices. [CTV News](https://ctvnews.ca/calgary/article/calgary-police-warn-of-ai-scam-using-officers-voices-to-defraud-victims) |

Scam-Ishara never listens to the call. It asks one question: **did the police system really start it?** A better deepfake does not change the answer.

## Four calls, four answers

<table>
  <tr>
    <td width="25%"><img src="art/img/stamp-1-416.webp" alt="A stamp with a green signal: an officer with a headset plugs a cable into a switchboard"></td>
    <td width="25%"><img src="art/img/stamp-2-416.webp" alt="A stamp with a red broken signal: a man in a red polka-dot shirt holds a cut-out mask of the officer's face"></td>
    <td width="25%"><img src="art/img/stamp-3-416.webp" alt="A stamp with a dark signal: an angry man in a phone box at night points straight at you"></td>
    <td width="25%"><img src="art/img/stamp-4-416.webp" alt="A stamp with a green signal: a smiling boy holds up a phone that shows a small green signal"></td>
  </tr>
  <tr>
    <td valign="top"><b>A real officer</b><br>Green, by itself.<br><i>Talk normally.</i></td>
    <td valign="top"><b>A faked police number</b><br>Red, by itself.<br><i>Hang up.</i></td>
    <td valign="top"><b>A stranger: “I'm police”</b><br>Unlit. Not verified.<br><i>One tap: hang up and call 901.</i></td>
    <td valign="top"><b>A friend, new number</b><br>Unlit, then green after Identity Check.<br><i>Wait until he proves it with UAE Pass.</i></td>
  </tr>
</table>

<p align="center"><img src="art/readme/states.en.png" alt="The four states. Green, proven real: the mark is whole. Red, not the police: the mark is cut in two halves that have slipped apart. Unlit, not verified: a dark lens with a thin dashed mark. Amber, checking: the mark is turned to an X. An outage is never red" width="100%"></p>
<p align="center"><img src="art/readme/states.ar.png" alt="الحالات الأربع. أخضر، مكالمة مُثبتة: العلامة كاملة. أحمر، ليست الشرطة: العلامة مقطوعة إلى نصفين. مطفأة، غير موثّقة: عدسة داكنة وعلامة رفيعة. كهرماني، جارٍ التحقق: العلامة على شكل X. العطل لا يظهر أحمر أبداً" width="100%"></p>

## Architecture

<p align="center"><img src="art/img/09-architecture-1672.webp" alt="Three scenes joined by one thick dark wire. Left: an officer with a headset, in a small building with a wind tower, stamps a paper capsule marked with a green cross-in-a-circle. Middle: in a round tower under a big green signal, an inspector studies the capsule through a magnifying glass beside an open book of keys, and used capsules fall into a furnace below. Right: a grandmother in an amber flowered scarf holds up a phone with the same green signal, next to a black cat. Below them, a man in a red polka-dot shirt, printed with doubled outlines, holds a phone whose thin red wire runs under the tower and ends in frayed threads." width="100%"></p>
<p align="center"><sub>The police system signs, the hub checks, and the phone turns green. The scammer's wire leads nowhere.</sub></p>

<p align="center"><img src="art/readme/hub.en.png" alt="The architecture. Dubai Police, other police forces, and banks and ministries each send a signed message to one call hub. The hub checks the signature, then forgets the call, and the citizen's phone turns green: proven real. A scammer reaches the same phone on a separate red wire that never passes the hub: a call with no proof, so the signal stays unlit or turns red" width="100%"></p>
<p align="center"><img src="art/readme/hub.ar.png" alt="بنية النظام. شرطة دبي وأجهزة الشرطة الأخرى والبنوك والوزارات ترسل كلها رسالة موقّعة إلى مركز مكالمات واحد. يفحص المركز التوقيع ثم ينسى المكالمة، ويضيء هاتف المواطن بالأخضر. أما المحتال فيصل إلى الهاتف نفسه عبر سلك أحمر لا يمرّ بالمركز" width="100%"></p>

There are three parts. Each one knows as little as possible.

| Part | What it does | What it holds | Code |
|---|---|---|---|
| **Police calling system** | Signs a small message for every outgoing call | Its own private key | [`event.js`](src/protocol/event.js), [`sign.js`](src/protocol/sign.js) |
| **Call hub** | Checks each message, and remembers it only while the call lasts | Public keys and registered lines of approved authorities | [`hub.js`](src/protocol/hub.js) |
| **Citizen's phone** | Asks the hub about the call that is ringing, and shows the signal | Nothing. No keys, no history | [`phone.js`](src/protocol/phone.js) |

### One official call, step by step

```mermaid
sequenceDiagram
    autonumber
    participant O as Officer
    participant S as Police calling system
    participant H as Call hub
    participant P as Citizen's phone
    O->>S: Dials the citizen
    S->>S: Signs "call.started" with the private key
    S->>H: Signed message
    H->>H: Runs 7 checks
    S-->>P: The phone rings
    P->>H: This line is calling my number. Is it proven?
    H-->>P: Yes, Dubai Police
    Note over P: GREEN
    O->>S: Hangs up
    S->>H: Signed "call.ended"
    H->>H: Deletes the record
```

### The signed message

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

All numbers are made up. The signature is ECDSA P-256 with SHA-256 over the seven fields above it. The code calls this message an *event*.

### The hub's checks, in order

The first check that fails ends it, and the message is refused.

| # | The question | Stops |
|:-:|---|---|
| 1 | Does it have the right shape? | Broken data |
| 2 | Is the sender on the approved list? | A scammer with his own key |
| 3 | Does the signature match every field? | A message changed on the way |
| 4 | Does this phone line belong to the sender? | A bank vouching for a police line |
| 5 | Is it from the future? | Wrong clocks |
| 6 | Is it older than 60 seconds? | Old messages |
| 7 | Was it used before? | A copied message sent again |

### How the phone decides

| What the phone learns | The signal |
|---|---|
| The hub has a valid message for this exact call | **Green** |
| The number is a police line, but the hub has no message | **Red** |
| Any other caller, nothing proven | **Unlit** |
| The hub cannot be reached | **Amber**, never red |

What is stored and for how long, Identity Check between friends, and twelve open questions: **[docs/protocol.md](docs/protocol.md)**.

## Try to fool it

The [demo](https://v1r3s.github.io/scam-ishara/demo/) uses real signatures (Web Crypto, in your browser), and each attack changes what is really sent.

<table>
  <tr>
    <td width="50%"><a href="https://v1r3s.github.io/scam-ishara/demo/?call=1"><img src="art/screens/call-1.png" alt="The demo, a real officer. The phone is green: Proven real. Beside it, three steps with check marks explain why"></a></td>
    <td width="50%"><a href="https://v1r3s.github.io/scam-ishara/demo/?call=2"><img src="art/screens/call-2.png" alt="The demo, a faked police number. The phone is red: Not the police. Beside it, three steps explain why"></a></td>
  </tr>
  <tr>
    <td><a href="https://v1r3s.github.io/scam-ishara/demo/?call=3"><img src="art/screens/call-3.png" alt="The demo, a stranger. The signal is unlit: Not verified"></a></td>
    <td><a href="https://v1r3s.github.io/scam-ishara/demo/?attack=offline"><img src="art/screens/hub-offline.png" alt="The demo with the hub switched off. The phone is amber: Cannot check"></a></td>
  </tr>
</table>

| Attack | Result | What stopped it |
|---|---|---|
| Change one digit in a signed message | Red | The signature covers every character |
| Send an old message again | Red | Each message works once, for one minute |
| Sign it yourself | Red | Only approved keys are believed |
| Switch off the hub | Amber, never red | The phone admits it cannot check |
| A real officer uses a personal phone | Unlit, although he is real | Nothing. This is a known limitation |

## The plan

<p align="center"><img src="art/img/06-three-stops-1200.webp" alt="A creek with three scenes. Left: workers build a small dock under one green lamp. Middle: three boats are tied together under five green lamps. Right: a busy market where every phone glows green" width="100%"></p>

| | Stop | What happens | Who must agree |
|:-:|---|---|---|
| **1** | **Pilot** | The Dubai Police app notifies you when an officer calls: *Dubai Police is calling you now.* | Dubai Police. No change to phones |
| **2** | **National hub** | Other police forces, ministries and banks send the same signed message to one hub | Each authority that joins, and whoever runs the hub |
| **3** | **Call screen** | Telecom operators, Apple and Google show the signal on the call screen, and [UAE Pass](https://u.ae/en/about-the-uae/digital-uae/digital-transformation/platforms-and-apps/the-uae-pass-app) adds person-to-person checks | Telecom operators, phone makers, UAE Pass |

## Limitations

1. **Officers must use the system.** A real officer on a personal phone stays unlit.
2. **Phone makers must agree.** Until then, the signal is a notification from an app.
3. **No messaging apps yet.** Calls inside those apps never reach the phone's call screen.
4. **The hub can go offline.** The phone then shows amber. Never red, never green.
5. **It labels calls, it doesn't block them.** Unlit means nothing is proven, not that the caller is lying.
6. **The demo is a simulation in one browser**, not a finished product.

**Doesn't this exist already?** Parts of it do:

| Today | What it does | What Scam-Ishara adds |
|---|---|---|
| UK bank apps ([Monzo](https://monzo.com/blog/2023/09/06/making-it-clear-when-were-on-a-call-with-you/), [Starling](https://www.starlingbank.com/news/starling-bank-launches-in-app-tool-to-combat-bank-impersonation/), [Nationwide](https://www.nationwide.co.uk/media/news/nationwide-launches-new-call-checker-as-brits-lose-confidence-due-to-scam-calls)) | Open the bank's app to see if the bank is calling you | Nothing to open. The signal is on the call screen |
| [Singapore Police](https://www.police.gov.sg/media-hub/police-life/2026/11/know-whos-calling-spf-launches-single-caller-id-to-combat-scams) | One caller ID for all police calls to the public | It warns you in red when a police number has no proof |
| [Google scam detection](https://blog.google/security/new-ai-powered-scam-detection-features/) | AI on the phone listens for signs of a scam | Nothing listens. It checks where the call came from |

901 is the Dubai Police call centre for non-emergency situations and inquiries ([Government of Dubai Media Office](https://mediaoffice.ae/en/news/2025/september/06-09/dubai-police)). The demo never dials it.

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer. The site itself has no dependencies.

```sh
node build.mjs            # builds the site into dist/
node scripts/serve.mjs    # http://localhost:4173/scam-ishara/
node --test               # 21 tests of the protocol
```

<details>
<summary><b>What is in each folder</b></summary>

```text
build.mjs          The whole build: wraps pages in the shared layout, in English and Arabic
src/content/       Every word: en.mjs and ar.mjs, same keys in the same order
src/pages/         One function per page that returns its HTML
src/styles/        tokens.css holds the five colours. No other file may name a colour
src/svg/           The signal and the two diagrams, written by hand
src/protocol/      The logic: messages, signatures, the hub's checks, the phone's decision
src/js/            The menu, and the demo's stage and stories
test/              The protocol's tests
docs/protocol.md   The message, the checks, the decision table, open questions
art/               Exported pictures, SVGs and screenshots. Not free to reuse
scripts/           Images, contrast, screenshots, checks
```

Plain HTML, CSS and JavaScript modules. No framework, no tracking, no cookies, no forms, no outside requests. GitHub Actions runs the tests before every deploy.

</details>

## Credits and licence

- **Idea and art direction:** Khaled Alkhawaldeh, Software Engineering student, Al Ain University.
- **Illustrations:** made with ChatGPT, from a style sheet and prompts by Khaled. **Code:** written with Claude Code. **Logo, signals and diagrams:** hand-written SVG.
- **Letters:** [Lalezar](https://github.com/BornaIz/Lalezar), [IBM Plex Sans and IBM Plex Sans Arabic](https://github.com/IBM/plex), under the SIL Open Font License.
- The code is free to reuse under the [MIT licence](LICENSE). **The illustrations, the logo and the name are not**: see [art/README.md](art/README.md).
- Student concept. Not an official service. There is no police logo, UAE Pass logo, flag, emblem or uniform anywhere.

<p align="center"><img src="art/readme/footer.en.png" alt="No signal, no police." width="100%"></p>
<p align="center"><img src="art/readme/footer.ar.png" alt="لا إشارة؟ ليست الشرطة." width="100%"></p>
