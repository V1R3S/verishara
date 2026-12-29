// The part every page shares: <head>, the header with the menu and the language switch, and the footer.
// A page hands in its title, its description and its body, and gets a whole HTML document back.

const SITE = "https://v1r3s.github.io/verishara/";

export function layout(h, page) {
  const { words: w, base, home, href, signal, esc, PAGES, INKS } = h;
  const rtl = w.dir === "rtl";
  const slugPath = h.page.slug ? h.page.slug + "/" : "";
  // The switch keeps you on the same page, in the other language.
  const other = rtl ? base + slugPath : base + "ar/" + slugPath;
  const canonical = SITE + (rtl ? "ar/" : "") + slugPath;
  const font = rtl ? "lalezar-arabic-400-normal" : "lalezar-latin-400-normal";

  const menu = PAGES.map((p) =>
    `<a href="${href(p.key)}"${p.key === h.page.key ? ' aria-current="page"' : ""}${p.key === "demo" ? ' class="to-demo"' : ""}>${w.nav[p.key]}</a>`).join("");

  return `<!doctype html>
<html lang="${w.lang}" dir="${w.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="theme-color" content="${INKS.night}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${SITE}${slugPath}">
<link rel="alternate" hreflang="ar" href="${SITE}ar/${slugPath}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:image" content="${SITE}art/img/share.jpg">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${base}assets/fonts/${font}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/site.css">
${(page.styles ?? []).map((s) => `<link rel="stylesheet" href="${base}assets/${s}">`).join("\n")}
<script type="module" src="${base}assets/js/site.js"></script>
${(page.scripts ?? []).map((s) => `<script type="module" src="${base}assets/js/${s}"></script>`).join("\n")}
</head>
<body class="page-${h.page.key}">
<a class="skip" href="#main">${w.nav.skip}</a>
<header class="top">
  <a class="brand" href="${home}" aria-label="${esc(w.name)}: ${esc(w.nav.home)}">
    ${signal("green", { ground: "night", cls: "brand-mark" })}
    <span class="brand-name">${w.name}</span>
    <span class="brand-other" lang="${rtl ? "en" : "ar"}" dir="${rtl ? "ltr" : "rtl"}" aria-hidden="true">${w.nameOther}</span>
  </a>
  <nav aria-label="${esc(w.nav.label)}">${menu}<span class="inkline" aria-hidden="true"></span></nav>
  <a class="lang" href="${other}" lang="${rtl ? "en" : "ar"}" hreflang="${rtl ? "en" : "ar"}" aria-label="${esc(w.nav.switchLabel)}">${w.nav.switchTo}</a>
</header>
<main id="main">
${page.body}
</main>
<footer class="foot">
  <p class="foot-slogan ink">${w.slogan}</p>
  <p class="disclaimer"><span class="stamp-word">${w.disclaimer}</span></p>
  <div class="foot-notes">
    <p>${w.footer.by}</p>
    <p>${w.footer.made}</p>
    <p>${w.footer.colophon} ${w.footer.rights}</p>
    <p class="foot-links"><a href="${w.github}">${w.footer.github}</a><a href="${base}Verishara-slides.pdf">${w.footer.slides}</a><a href="${href("about")}">${w.nav.about}</a></p>
  </div>
</footer>
</body>
</html>
`;
}
