// The part every page shares: <head>, the floating menu bar, and the footer.
// A page hands in its title, its description and its body, and gets a whole HTML document back.

const SITE = "https://v1r3s.github.io/scam-ishara/";

// Small line drawings for the big menu, written by hand. One stroke weight, one colour.
const icon = (paths) => `<svg class="menu-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  states: icon('<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="5"/><path d="M16 7V25M7 16H25"/>'),
  calls: icon('<rect x="4" y="4" width="10" height="10"/><rect x="18" y="4" width="10" height="10"/><rect x="4" y="18" width="10" height="10"/><rect x="18" y="18" width="10" height="10"/>'),
  architecture: icon('<rect x="3" y="4" width="8" height="8"/><rect x="3" y="20" width="8" height="8"/><rect x="20" y="11" width="9" height="10"/><path d="M11 8C16 8 15 14 20 14M11 24C16 24 15 18 20 18"/>'),
  steps: icon('<path d="M3 26H10V19H17V12H24V5H29"/>'),
  protocol: icon('<path d="M7 3H20L25 8V29H7ZM12 14H20M12 19H20M12 24H17"/>'),
};

export function layout(h, page) {
  const { words: w, base, home, href, signal, picture, esc, INKS } = h;
  const rtl = w.dir === "rtl";
  const other = rtl ? "en" : "ar";
  const slugPath = h.page.slug ? h.page.slug + "/" : "";
  // The switch keeps you on the same page, in the other language.
  const switchTo = rtl ? base + slugPath : base + "ar/" + slugPath;
  const canonical = SITE + (rtl ? "ar/" : "") + slugPath;
  const font = rtl ? "lalezar-arabic-400-normal" : "lalezar-latin-400-normal";
  const n = w.nav;

  const here = (key) => (key === h.page.key ? ' aria-current="page"' : "");
  const link = (key) => `<a class="nav-link" href="${href(key)}"${here(key)}>${n[key]}</a>`;
  const item = (key, to) => `<li><a href="${to}">${ICONS[key]}<span><b>${n[key].name}</b><span>${n[key].line}</span></span></a></li>`;

  // The big menu under "How it works": two short lists and one featured card.
  const mega = `
      <div class="mega" id="mega">
        <div><p class="mega-head">${n.signalHead}</p><ul>${item("states", href("home") + "#states")}${item("calls", href("home") + "#calls")}</ul></div>
        <div><p class="mega-head">${n.systemHead}</p><ul>${item("architecture", href("how") + "#architecture")}${item("steps", href("how") + "#steps")}${item("protocol", w.github + "/blob/main/docs/protocol.md")}</ul></div>
        <a class="mega-card" href="${href("demo")}?attack=tamper">${picture("stamp-2", { alt: "", sizes: "120px" })}<span><span class="tag">${n.featured.tag}</span><b>${n.featured.name}</b><span>${n.featured.line}</span></span></a>
      </div>`;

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
<a class="skip" href="#main">${n.skip}</a>
<header class="top">
  <div class="bar">
    <a class="brand" href="${home}" aria-label="${esc(w.name)}: ${esc(n.home)}">${signal("green", { ground: "night", cls: "brand-mark" })}<span class="brand-name">${w.name}</span></a>
    <nav id="menu" aria-label="${esc(n.label)}">
      <span class="glide" aria-hidden="true"></span>
      <button type="button" class="nav-link mega-button" aria-expanded="false" aria-controls="mega"${here("how")}>${n.how}<svg class="chevron" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4L6 8L10 4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>${mega}
      ${link("plan")}
      ${link("limits")}
      ${link("about")}
    </nav>
    <a class="lang" href="${switchTo}" lang="${other}" hreflang="${other}" aria-label="${esc(n.switchLabel)}">${n.switchTo}</a>
    <a class="cta" href="${href("demo")}"${here("demo")}>${n.demo}</a>
    <button type="button" class="burger" aria-expanded="false" aria-controls="menu" aria-label="${esc(n.burger)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="b1" d="M3 8H21"/><path class="b2" d="M3 16H21"/></svg></button>
  </div>
</header>
<main id="main">
${page.body}
</main>
<footer class="foot">
  <p class="foot-slogan ink">${w.slogan}</p>
  <div class="foot-notes">
    <p>${w.footer.by}<br>${w.disclaimer}</p>
    <p>${w.footer.made}</p>
    <p>${w.footer.colophon}<br>${w.footer.rights}</p>
    <p class="foot-links"><a href="${href("how")}">${n.how}</a><a href="${href("plan")}">${n.plan}</a><a href="${href("limits")}">${n.limits}</a><a href="${href("about")}">${n.about}</a><a href="${base}Scam-Ishara-slides.pdf">${w.footer.slides}</a><a href="${w.github}">${w.footer.github}</a></p>
  </div>
</footer>
</body>
</html>
`;
}
