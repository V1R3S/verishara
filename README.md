<p align="center"><b>Student concept. Not an official service.</b> &nbsp;·&nbsp; <a href="README.ar.md">العربية</a></p>

<p align="center"><img src="art/img/08-long-wire-1600.webp" alt="One long telephone wire strung on poles across an old Gulf town, drawn like a 1960s screen-printed poster. At the left end an officer with a headset sits at a desk. At the right end a grandmother in a flowered scarf answers her telephone. Between them the wire carries birds, a kite, a cat, washing on pegs, and in the middle a round green signal hanging like a lantern. Below the wire sits a man in a red polka-dot shirt, printed with doubled outlines, with his own red wire tied in a knot" width="100%"></p>

<p align="center"><img src="art/readme/title.en.png" alt="Verishara, with the name in Arabic beside it, فيري إشارة. The logo is a round green lens in a thick ring with a printer's registration mark inside. Slogan: No signal, no police. DeepfakeX Challenge, Digital Identity Protection. Student concept, not an official service" width="100%"></p>

**The problem.** AI can copy an officer's voice, and caller ID can be faked, so people can't tell if a police call is real.

**The idea.** Verishara puts a signal on the phone's call screen that never judges the voice: it checks whether the call is proven, and turns green only then.

**The status.** A student concept for Dubai Police's DeepfakeX Challenge (Digital Identity Protection track), with a working simulation in the browser. Nobody has agreed to build it.

<p align="center">
  <a href="https://v1r3s.github.io/verishara/"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="https://v1r3s.github.io/verishara/demo/"><b>Demo</b></a> &nbsp;·&nbsp;
  <a href="Verishara-slides.pdf"><b>Slides</b></a> &nbsp;·&nbsp;
  <a href="docs/protocol.md">Protocol</a> &nbsp;·&nbsp;
  <a href="#the-four-calls">Four calls</a> &nbsp;·&nbsp;
  <a href="#what-it-cant-do-yet">Limits</a> &nbsp;·&nbsp;
  <a href="#credits">Credits</a>
</p>

<p align="center"><a href="https://v1r3s.github.io/verishara/demo/?call=2"><img src="art/screens/call-2.gif" alt="A moving picture of the demo. A phone rings and shows Dubai Police with a police number. The name and number look perfect. Then the phone asks the hub, the hub has no event for this call, and the lens turns red by itself: Not the police. Only now are the name and number printed slipped, with a red ghost edge. The caller's words appear as typed captions: Do not hang up. Do not tell anyone. The main button says Hang up and call 901" width="760"></a></p>
<p align="center"><sub>Call 2 in the demo, filmed in the browser. A scammer shows the real police number. No signed event reached the hub, so the lens turns red by itself. Before that moment the name and the number look perfect, and that is the whole danger.</sub></p>

## Same voice. Same number. Different caller.

<p align="center"><img src="art/img/02-two-callers-1200.webp" alt="Three rooms under a town skyline. Left: an officer with a headset at a tidy desk, printed cleanly in dark blue. Middle: a worried grandmother on her sofa holding the telephone, her cat beside her, and the wire from her phone splits in two. Right: a man who looks exactly like the officer, the same headset and moustache, but in a red polka-dot shirt with doubled outlines, under a row of theatre masks" width="100%"></p>

| The number can be faked | The voice can be faked |
|---|---|
| In 2022, a woman in the UAE told Khaleej Times that a scammer called her from a real Dubai Police number. [Khaleej Times](https://www.khaleejtimes.com/uae/crime/uae-dh21-million-from-phone-scams-cyber-crimes-recovered-and-returned-to-victims) | In December 2026, police in Calgary, Canada warned of scammers using AI copies of officers' voices. [CTV News](https://ctvnews.ca/calgary/article/calgary-police-warn-of-ai-scam-using-officers-voices-to-defraud-victims) |

Tools that listen for a fake voice have to keep up with every new AI model. Verishara never listens. It asks one question: **did the police system really start this call?** A better deepfake does not change the answer.

## The four calls

<table>
  <tr>
    <td width="25%"><img src="art/img/stamp-1-416.webp" alt="Stamp one, with a green signal in its corner: an officer with a headset plugs a cable into a switchboard"></td>
    <td width="25%"><img src="art/img/stamp-2-416.webp" alt="Stamp two, with a red broken signal: a man in a red polka-dot shirt, printed with doubled outlines, holds a cut-out mask of the officer's face on a stick"></td>
    <td width="25%"><img src="art/img/stamp-3-416.webp" alt="Stamp three, with a dark signal: an angry man in a phone box at night points straight at you"></td>
    <td width="25%"><img src="art/img/stamp-4-416.webp" alt="Stamp four, with a green signal: a smiling boy on a bench by the creek holds up a phone that shows a small green signal"></td>
  </tr>
</table>

<table>
  <tr><th width="92"></th><th>Who is calling</th><th>The signal</th><th>What you do</th></tr>
  <tr><td align="center"><img src="art/signal/green.svg" width="64" height="64" alt="Green: the mark is whole and upright"></td><td><b>A real officer</b>, calling through the police system</td><td><b>Green</b>, by itself. <i>Dubai Police is on this call.</i></td><td>Talk normally</td></tr>
  <tr><td align="center"><img src="art/signal/red.svg" width="64" height="64" alt="Red: the mark is cut in two halves that have slipped apart"></td><td><b>A scammer</b> with a faked police number</td><td><b>Red</b>, by itself. <i>This number says police. The police are not calling you.</i></td><td>Hang up</td></tr>
  <tr><td align="center"><img src="art/signal/unlit.svg" width="64" height="64" alt="Unlit: a dark lens with a thin dashed outline of the mark"></td><td><b>A stranger</b> on an unknown number who says he is police</td><td><b>Unlit.</b> <i>Not verified. Real police calls always turn green.</i></td><td>One tap: hang up and call 901</td></tr>
  <tr><td align="center"><img src="art/signal/green.svg" width="64" height="64" alt="Green: the mark is whole and upright"></td><td><b>A friend</b> with a new number</td><td>Unlit, until you press <b>Identity Check</b>. Then <i>Ahmed proved it's him with UAE Pass.</i></td><td>Wait for his proof</td></tr>
  <tr><td align="center"><img src="art/signal/amber.svg" width="64" height="64" alt="Amber: the mark is turned to an X, with a dashed circle"></td><td><b>Any call</b>, while the phone is checking or the hub is offline</td><td><b>Amber.</b> <i>Checking</i>, or <i>Cannot check right now.</i></td><td><b>An outage is never shown as red</b></td></tr>
</table>

Every state has its own shape and its own words, so it reads without colour.

<p align="center"><img src="art/readme/states.en.png" alt="The four signal states side by side. Green, proven real: the mark is whole. Red, not the police: the mark is cut in two halves that have slipped apart. Unlit, not verified: a dark lens with a thin dashed mark. Amber, checking: the mark is turned to an X" width="100%"></p>

## One hub, sealed messages

<p align="center"><img src="art/readme/hub.en.png" alt="The hub diagram. Dubai Police, other police forces, and banks and ministries each send a signed event along a wire to one call hub. The hub checks the seal, then forgets the call, and lights the citizen's phone green: proven real. A scammer reaches the same phone on a separate red wire that never passes the hub: a call with no event, so the lens stays dark or turns red" width="100%"></p>

When an officer calls through the police system, the system sends a signed *call started* event to one hub, and the hub tells the citizen's phone. Other police forces, ministries and banks can join by sending the same event. A scammer can still make the phone ring, but his call arrives with no event behind it. The diagram is hand-written SVG: [`src/svg/hub-diagram.js`](src/svg/hub-diagram.js).

<p align="center"><img src="art/img/05-exchange-1200.webp" alt="A tall building cut open like a doll's house, four floors. Top floor: three clerks stamp small capsules. Second floor: three inspectors study capsules through magnifying glasses. Third floor: a huge switchboard with a big green signal in the middle. Basement: a man sweeps used capsules into a furnace. At the door, the man in the red polka-dot shirt offers a capsule with a red broken mark, and a guard stops him" width="100%"></p>
<p align="center"><sub>The exchange, cut open. Top: authorities seal their capsules. Then inspectors check every seal, the hub lights the phones, and used capsules go into the furnace. At the door, the Copy tries to hand in one of his own.</sub></p>

### The event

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

All numbers are made up. The signature is ECDSA P-256 over the seven fields above it.

**What the phone does with it.** The phone never holds a private key. While it rings, it asks the hub: *this line is calling my number. Is it proven?*

| The hub says | The lens |
|---|---|
| An accepted event matches this exact call | **Green** |
| The caller's number is a police line, but there is no event | **Red** |
| Not an official line, nothing proven | **Unlit** |
| *(the hub cannot be reached)* | **Amber**, never red |

The hub refuses an event that was changed, is too old, was already used, or comes from a sender that is not approved. The checks in order, the decision table, what is stored and for how long, and twelve open questions: **[docs/protocol.md](docs/protocol.md)**.

## Try to fool it

The [demo](https://v1r3s.github.io/verishara/demo/) is a phone on a printed sheet. The signing and checking are real (Web Crypto, in your browser), and each attack changes what is really sent.

<table>
  <tr>
    <td width="50%"><a href="https://v1r3s.github.io/verishara/demo/?call=1"><img src="art/screens/call-1.png" alt="The demo, call 1. The phone shows a green lens, Proven real, Dubai Police is on this call. Beside it the exchange shows a signed event travelling from the police system to the hub and on to the phone"></a><br><sub>1. A real officer: green, by itself</sub></td>
    <td width="50%"><a href="https://v1r3s.github.io/verishara/demo/?call=2"><img src="art/screens/call-2.png" alt="The demo, call 2. The phone shows a red lens with a broken mark, Not the police. The name Dubai Police and the number are printed slipped. The main button says Hang up and call 901"></a><br><sub>2. A faked police number: red, by itself</sub></td>
  </tr>
  <tr>
    <td><a href="https://v1r3s.github.io/verishara/demo/?call=3"><img src="art/screens/call-3.png" alt="The demo, call 3. The phone shows a dark lens, Not verified. Real police calls always turn green. An unknown number. The main button says Hang up and call 901"></a><br><sub>3. A stranger: unlit, not verified</sub></td>
    <td><a href="https://v1r3s.github.io/verishara/demo/?call=4"><img src="art/screens/call-4.png" alt="The demo, call 4. After Identity Check the phone shows a green lens: Ahmed proved it's him with UAE Pass. The exchange shows Ahmed's phone marked Confirmed"></a><br><sub>4. A friend: green only after his own proof</sub></td>
  </tr>
</table>

| Attack | What happens | What stopped it |
|---|---|---|
| Change one letter in the event after it was signed | The hub refuses it. No green. | The signature covers every letter |
| Send an old event again | Refused: already used, and later too old | The hub remembers used events until they expire |
| Sign an event as an authority that is not approved | Refused | Only keys on the approved list are believed |
| Take the hub offline | **Amber**: *Cannot check right now.* Never red | An outage must not look like a fake |
| A real officer calls from his personal phone | Unlit, although he is real | **Nothing. This is a known limit**, and why officers must always use the system |

<p align="center"><a href="https://v1r3s.github.io/verishara/demo/?attack=offline"><img src="art/screens/hub-offline.png" alt="The demo with the hub taken offline. The phone shows an amber lens with the mark turned to an X: Cannot check right now. The exchange shows the hub flagged offline and a signed event that could not be delivered" width="80%"></a></p>

Links such as `/demo/?call=2` and `/demo/?attack=replay` open one exact story.

## The plan, in three stops

<p align="center"><img src="art/img/06-three-stops-1200.webp" alt="A creek with three scenes from left to right. Left: workers build a small dock under a single green signal lamp. Middle: three boats are being tied together under a row of five green lamps. Right: a busy market and a wedding where every person holds a phone that glows green. In front, a boat carries an officer holding a green lantern, a grandmother, a student and a cat. Far left, alone in a leaking rowing boat, the man in the red polka-dot shirt bails out water" width="100%"></p>

| | Stop | What happens | Who must agree |
|:-:|---|---|---|
| **1** | **Pilot** | The Dubai Police app notifies you when an officer calls: *Dubai Police is calling you now.* | Dubai Police. No change to phones |
| **2** | **National hub** | Other police forces, ministries and banks send the same signed event to one hub. Each event is deleted after the call | Each authority that joins, and whoever runs the hub |
| **3** | **Call screen** | Telecom operators, Apple and Google show the signal on the call screen, and [UAE Pass](https://u.ae/en/about-the-uae/digital-uae/digital-transformation/platforms-and-apps/the-uae-pass-app) adds person-to-person checks | Telecom operators, phone makers, UAE Pass |

There are no dates here on purpose. Nobody has agreed to anything.

## What it can't do yet

<p align="center"><img src="art/img/07-morning-1200.webp" alt="The same town as on the cover, now in the morning. The signal in the sky is dark. Life goes on: a man waters his plants, the barber cuts hair, the baker carries bread, a boy skips rope. In the bottom right corner the man in the red polka-dot shirt walks out of the picture, and a cut red wire lies in the lane" width="100%"></p>

1. **Officers must always call through the system.** If one calls from a personal phone, the lens stays unlit even though he is real.
2. **The call screen needs phone makers to agree.** Until then the signal lives in an app notification.
3. **Messaging apps come later.** A call inside a messaging app never reaches the phone's call screen.
4. **The hub can be offline.** Then the phone shows amber. It never shows red because of an outage, and never green by guessing.
5. **It labels calls. It does not block them.** Unlit does not mean the caller is lying. It means nothing was proven.
6. **The demo is a simulation in one browser, not a secure product.** How the hub finds your phone, how authorities get and lose their keys, and who may learn that the police called you are open questions: [docs/protocol.md](docs/protocol.md#open-questions).

901 is the Dubai Police call centre for non-emergency situations and inquiries ([Government of Dubai Media Office](https://mediaoffice.ae/en/news/2025/september/06-09/dubai-police)). The demo never dials it.

## Related work, and what is different here

I read the public pages of these, and this is what I understood. None of them describes a signed call event. If I have misread one, the mistake is mine.

| What | How it works | Source |
|---|---|---|
| **UK bank apps with call checks** | Inside the bank's own app, you can see whether the bank is on the phone with you right now | [Monzo](https://monzo.com/blog/2023/09/06/making-it-clear-when-were-on-a-call-with-you/) (2023), [Starling](https://www.starlingbank.com/news/starling-bank-launches-in-app-tool-to-combat-bank-impersonation/) (2024), [Barclays](https://www.barclays.co.uk/ways-to-bank/mobile-banking-app/features/app-id/), [Nationwide](https://www.nationwide.co.uk/media/news/nationwide-launches-new-call-checker-as-brits-lose-confidence-due-to-scam-calls) (2026) |
| **Singapore Police's single caller ID** | Since 2 November 2026, all outgoing police calls to the public show one caller ID, followed by an SMS from the gov.sg sender ID | [Singapore Police Force](https://www.police.gov.sg/media-hub/police-life/2026/11/know-whos-calling-spf-launches-single-caller-id-to-combat-scams) |
| **WhoThis**, Singapore | A 2022 government hackathon proof of concept: log in to a website to check whether an official call is in progress | [Hack for Public Good 2022](https://www.hack.gov.sg/2022/whothis) |
| **CheckWho**, Singapore | Announced in Parliament in April 2023 as a tool to verify calls from public officers. I could not confirm that it launched | [Ministry statement](https://mddi.gov.sg/media-centre/parliament/20230414), [2023 prototype](https://hack.gov.sg/2023-prototypes/checkwho-v2/) |
| **Google's scam call detection** | Phone by Google can analyse the conversation in real time, on the device, and warn when it sounds like a scam | [Google, 2025](https://blog.google/security/new-ai-powered-scam-detection-features/), [Android, 2025](https://blog.google/security/whats-new-in-android-security-privacy-2025/) |

**What Verishara adds:**

- **The warning is on by default.** The bank tools and WhoThis ask you to open something while a caller is frightening you. Here the lens is already on the call screen.
- **It checks where the call came from, never the voice.** A perfect voice clone changes nothing, because nothing listens to the voice.
- **It can say red.** A known caller ID tells you what a police call should look like. Verishara also tells you when a call that looks right did not come from the police.
- **One signal for officials and for friends:** a hub for authorities, and UAE Pass for people, behind the same lens.
- **A way out:** one tap hangs up and calls 901.

I found no public service in the UAE that does this on the call screen. If there is one, I would like to hear about it.

## The one rule of the art

<p align="center"><img src="art/readme/rule.en.png" alt="The word POLICE printed twice. On the left it is sharp: in register. On the right its red and green ink layers have slipped apart, so it has ghost edges: slipped" width="100%"></p>

Old posters were printed one ink at a time. When the layers line up, the picture is sharp, and printers call that [in register](https://en.wikipedia.org/wiki/Printing_registration). When a layer slips, you get ghost edges and doubled eyes. **Real callers are printed in register. The scammer never is.** The website moves by the same rule: real things snap into register, fake things never do.

<p align="center"><img src="art/readme/inks.en.png" alt="The five inks as round dots. Night, #10243A: sky, big shapes, text. Paper, #F3E7CF: bare paper, never pure white. Green, #12A66A: proven real, and nothing else important. Red, #E2432A: the Copy and his calls. Amber, #F4A81D: windows, scarves, lamps, checking" width="100%"></p>

<p align="center"><a href="https://v1r3s.github.io/verishara/"><img src="art/img/01-cover-1200.webp" alt="A crowded old Gulf town at night. Dozens of lit amber windows show people on the phone. In the middle a grandmother in a flowered scarf holds an old telephone. A big green signal hangs in the sky like a moon. In a lane at the bottom, easy to miss, sits a man in a red polka-dot shirt whose outlines are printed double" width="100%"></a></p>
<p align="center"><sub>The cover. On the website you can drag a printer's loupe over it to find the Copy. When you find him: <i>Now imagine doing that with only your ears.</i></sub></p>

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer. The site itself has no dependencies.

```sh
node build.mjs            # builds the site into dist/
node scripts/serve.mjs    # http://localhost:4173/verishara/
node --test               # 21 tests of the protocol
```

Only the helper scripts need packages (`npm install`): `npm run images` exports the pictures with sharp, and `npm run shots` photographs every page in Edge with Playwright.

## Look inside

```text
build.mjs          The whole build: wraps pages in the shared layout, in English and Arabic
src/content/       Every word: en.mjs and ar.mjs, same keys in the same order
src/pages/         One function per page that returns its HTML
src/styles/        tokens.css holds the five inks. Nothing else may name a colour
src/svg/           The signal, the hub diagram and the exchange, written by hand
src/protocol/      The logic: events, signatures, the hub's checks, the phone's decision
src/js/            The loupe, the menu, and the demo's stage and stories
test/              The protocol's tests (node --test)
docs/protocol.md   The event, the checks in order, the decision table, open questions
art/               Exported pictures, SVGs and screenshots. Not free to reuse
scripts/           Images, contrast, screenshots, link check
CLAUDE.md          The signal states, the inks, the fonts and the rules, for the next session
```

Plain HTML, CSS and JavaScript modules. No framework, no tracking, no cookies, no forms, no outside requests. GitHub Actions runs the tests before every deploy.

| Command | Proves |
|---|---|
| `node --test` | A valid event gives green, a changed, expired, repeated or unapproved one is refused, hub offline gives amber |
| `npm run contrast` | Which ink may be text on which ink |
| `npm run check` | Every link and every picture on every page exists |
| `node scripts/demo-check.mjs` | All four calls and five attacks end in the right state, in both languages, at 360 and 1440 px |

## Credits

<p align="center"><img src="art/img/00-style-sheet-1200.webp" alt="The style sheet of the project, printed like a poster. An old Gulf town on a creek. The cast: an officer printed cleanly in dark blue, his copy in a red polka-dot shirt with every outline doubled, a grandmother in a flowered amber scarf, a boy with a backpack, and a black cat. Four overlapping circles of ink, and the four signals" width="100%"></p>

- **Idea, art direction and every decision:** Khaled Alkhawaldeh, Software Engineering student, Al Ain University.
- **Illustrations:** made with ChatGPT, from a style sheet and prompts by Khaled. The site only resizes and crops them.
- **Code:** written with Claude Code.
- **Logo, signals, hub diagram:** hand-written SVG.
- **Letters:** [Lalezar](https://github.com/BornaIz/Lalezar), [IBM Plex Sans and IBM Plex Sans Arabic](https://github.com/IBM/plex), all under the SIL Open Font License. The licence files are in [`src/fonts`](src/fonts).
- There is no Dubai Police logo, no UAE Pass logo, no flag, no emblem and no uniform anywhere. Names appear in plain text only.

## Licence

The code is free to reuse under the [MIT licence](LICENSE). **The illustrations, the logo and the name Verishara are not free to reuse**: see [art/README.md](art/README.md).

<p align="center"><img src="art/readme/footer.en.png" alt="No signal, no police. Student concept. Not an official service" width="100%"></p>
