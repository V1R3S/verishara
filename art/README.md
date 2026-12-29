# The art is not free to reuse

**Student concept. Not an official service.**

Everything in this folder belongs to Khaled Alkhawaldeh. All rights reserved.
The MIT licence of this repository covers the code only. It does **not** cover:

- the illustrations in `img/` (and their originals, which are not in the repository)
- the logo and the four signal marks in `logo/` and `signal/`
- the hub diagram in `diagram/`
- the screenshots and the film in `screens/`, and the pictures in `readme/`
- the slides, `Verishara-slides.pdf`
- the name "Verishara" and "فيري إشارة"

You may look at them, link to them, and show them when you write or talk about this project.
Please do not copy them into your own project, change them, sell them, or train a model on them.
If you want to use something, ask: open an issue in this repository.

## How it was made

- **Illustrations:** made with ChatGPT, from a style sheet and prompts written by Khaled Alkhawaldeh, who also did the art direction.
- **What the code does to them:** it resizes and crops (`scripts/images.mjs`). It never redraws or recolours.
- **Logo, signals, hub diagram:** SVG written by hand, in `src/svg/`. The `.svg` files here are written by `build.mjs`.
- **Screenshots and film:** taken from the running demo by `scripts/demo-media.mjs`.
- **README pictures:** rendered from the site's own styles by `scripts/readme-art.mjs`.

There is no police logo, no UAE Pass logo, no flag, no emblem and no uniform in any picture.

## What is in here

| Folder | What |
|---|---|
| `img/` | The nine pictures as AVIF and WebP at several widths, the four stamps cut from picture 04, and one JPEG for link previews |
| `manifest.json` | The size of every picture, and a list of any that were missing when the export ran |
| `signal/` | The signal in its four states: green, red, unlit, amber |
| `logo/` | The mark alone |
| `diagram/` | The hub diagram, in English and Arabic |
| `screens/` | The four calls and the hub offline, in both languages, and a GIF of call 2 |
| `readme/` | The designed pieces of the README |
