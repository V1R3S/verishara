// A tiny local server for /dist.  npm run serve  ->  http://localhost:4173/scam-ishara/
// It answers under /scam-ishara/ as GitHub Pages will, and under / as well.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const PORT = Number(process.env.PORT ?? 4173);
const TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", json: "application/json", svg: "image/svg+xml", avif: "image/avif", webp: "image/webp", png: "image/png", jpg: "image/jpeg", gif: "image/gif", woff2: "font/woff2", pdf: "application/pdf", txt: "text/plain; charset=utf-8" };

createServer(async (request, response) => {
  let file = decodeURIComponent(new URL(request.url, "http://x").pathname).replace(/^\/scam-ishara(\/|$)/, "/");
  let full = path.join(DIST, file);
  if (!full.startsWith(DIST)) { response.writeHead(403).end(); return; }
  try {
    if ((await stat(full)).isDirectory()) {
      if (!file.endsWith("/")) { response.writeHead(301, { Location: request.url + "/" }).end(); return; }
      full = path.join(full, "index.html");
    }
    let body = await readFile(full);
    const type = TYPES[path.extname(full).slice(1)] ?? "application/octet-stream";
    const headers = { "Content-Type": type, "Cache-Control": "no-cache" };
    // Text is sent gzipped, as GitHub Pages does, so that speed measurements here are fair.
    if (/text|javascript|json|svg/.test(type) && /gzip/.test(request.headers["accept-encoding"] ?? "")) { body = gzipSync(body); headers["Content-Encoding"] = "gzip"; }
    response.writeHead(200, headers).end(body);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain" }).end("404");
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}/scam-ishara/`));
