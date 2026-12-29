# Verishara

Khaled Alkhawaldeh's entry for Dubai Police's DeepfakeX Challenge (student, Digital Identity Protection track).
A signal on the phone's call screen that shows whether a call is **proven**. It never judges the voice.
Slogan: **No signal, no police.** Arabic name: **فيري إشارة**. Arabic slogan: **لا إشارة؟ ليست الشرطة.**

Judges open this repo and the site. Write for them, and for Khaled, who must be able to read and explain every file.

## The four signal states. Never change these.

| State | Meaning | Shape (must differ without colour) |
|---|---|---|
| GREEN | Proven real. Lights by itself for official calls, or after a friend proves himself. | Mark whole and upright |
| RED | This number says police, but the police are not calling you. | Mark cut in two halves that have slipped apart |
| UNLIT | "Not verified. Real police calls always turn green." | Dark lens, thin dashed outline of the mark |
| AMBER | Checking, or "Cannot check right now" when the hub is offline. | Mark turned to an X, dashed circle |

- **Never show red because of an outage.** Hub offline is always amber.
- Every state differs by shape and by text, never by colour alone.
- The drawing lives in one place: `src/svg/signal.js`. The decision lives in one place: `src/protocol/phone.js`.

## Art direction: Off-Register

A 1960s public-safety poster, screen-printed in five flat inks, set in an old Gulf town.
**The one rule: real things are printed in perfect register, fakes have slipped ink layers.**
In motion: real things snap into register, fake things never do.

### The five inks (`src/styles/tokens.css`, and nowhere else)

`--night #10243A` · `--paper #F3E7CF` · `--green #12A66A` · `--red #E2432A` · `--amber #F4A81D`

No other colour, no opacity tints, no hex codes outside `tokens.css` (the build reads the file for SVG exports).

Contrast (`npm run contrast` prints the table). Allowed text pairs:
- Body text: night on paper, night on green, night on amber, paper on night, green on night, amber on night.
- Big text only (24px or more): night on red, paper on red, red on night, red on paper.
- Never as text: green, amber or paper on each other; green or amber on paper. Use night text beside a coloured mark instead.

Our inks are close to the UAE flag's colours. **Never let red, green, light and dark sit together as stripes.** Ink swatches are dots.

### Fonts (self-hosted in `src/fonts`, with their OFL licence files)

- Headlines: **Lalezar** (Arabic and Latin).
- Body: **IBM Plex Sans** and **IBM Plex Sans Arabic**.
- No other font, no font service. Code samples are set in Plex too.

### Look

Flat ink, visible paper grain, hard edges, big type, dense art. Pages are laid out like printed sheets:
registration marks in the corners, ink dots in the margin, captions like a print shop's notes ("Plate 5.").

Do not use: gradients, glows, glass panels, drop shadows (a hard shadow is a slipped layer, and only fakes slip),
rounded cards in a grid with an icon on each, emoji headings, stock icons, a wall of badges,
or words like revolutionary, seamless and cutting-edge.

### Motion (`src/styles/motion.css`)

Each part moves the way its material would in a print shop: ink layers slide into register, plates are pulled
with a squeegee, stamps are pressed. Only starting poses are written there, so pages end exactly as drawn.
Everything sits inside `prefers-reduced-motion: no-preference`: with reduced motion, nothing slides and everything
is already in register. Fakes (`.slipped`, `.is-fake`, the red signal) never settle.

## Pictures

- Originals are in `/art-source` (not committed). Exports are in `/art/img` (`npm run images`).
- **Never redraw, recolour or distort them. Never invent replacement illustrations.** Resizing and cropping only.
- A missing picture becomes a flat night block with its file name (the build does this), and is listed in `art/manifest.json`.
- Every picture has a real alt text in both languages (`alt` in `src/content/en.mjs` and `ar.mjs`).
- Hand-written SVG only for: the logo and four signals (`src/svg/signal.js`) and the hub diagram (`src/svg/hub-diagram.js`).

## Rules that must never be broken

- No Dubai Police logo, UAE Pass logo, flag, emblem, uniform or official-looking seal. Names in plain text only.
- "Student concept. Not an official service." is in the footer of every page, always visible in the demo, and at the top of the README.
- No invented statistics, quotes, partners or awards. Every outside fact needs a link, next to the sentence.
- No tracking, no cookies, no forms. No outside requests at all.
- No recorded, generated or cloned voice anywhere. Captions are typed text.
- Pressing "Hang up and call 901" never dials anything. All phone numbers are obviously fake.
- Never store a private key in the repo. Demo keys are created in the browser each time.
- Do not push or publish without asking Khaled. The repo is private until he says so.

## How it is built

Plain HTML, CSS and JavaScript modules. No framework. One tiny build script.

```text
build.mjs            wraps pages in the shared layout (EN at /, AR at /ar/), writes <picture> tags, exports SVGs, copies files to /dist
src/content/         every word: en.mjs and ar.mjs, same keys in the same order
src/pages/           one function per page that returns its HTML
src/layout.mjs       <head>, header, footer
src/styles/          tokens, fonts, base, sheet, pages, motion (joined into one site.css), demo.css
src/js/              site.js (menu ink bar, arrivals), loupe.js (home), demo scripts
src/svg/             signal.js, hub-diagram.js: used by the build and by the browser
src/protocol/        the demo's logic: pure modules, no page code, tested with node --test
src/data/            copy-position.json: where the Copy hides on the cover
scripts/             images, contrast, serve, shots, check-links
docs/protocol.md     the event format, the checks, the decision table, open questions
art/                 exported pictures, SVGs, screenshots. Not free to reuse (art/README.md)
```

Commands: `npm run build` · `npm run serve` (http://localhost:4173/verishara/) · `npm test` · `npm run images` ·
`npm run contrast` · `npm run check` (links and images) · `npm run shots` (screenshots at 360, 768, 1440 in both languages).

All links inside the site are relative, because it is served under `/verishara/` on GitHub Pages.

## When you change something

- A new sentence goes into **both** content files. Arabic is real right-to-left: use logical CSS properties (`inline-start`, not `left`).
- After a visual change: `npm run build`, `npm run shots`, and look at the pictures at 360 px in Arabic before saying it is done.
- After a logic change: `npm test`. The tests run in GitHub Actions before every deploy.
- Commit in small steps with clear messages.
