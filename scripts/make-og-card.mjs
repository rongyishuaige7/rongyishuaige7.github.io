// Renders public/og-card.png from the built hero, so the social card never drifts from the page.
// Run `npm run build` first: the script serves dist/, screenshots the desk, and re-frames it on a
// 1200 × 630 canvas.
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";

const root = new URL("../dist/", import.meta.url).pathname;
const target = new URL("../public/og-card.png", import.meta.url).pathname;
if (!existsSync(join(root, "index.html"))) {
  console.error("dist/index.html is missing; run `npm run build` first.");
  process.exit(1);
}
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon" };
const server = createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://localhost").pathname)).replace(/^(\.\.[/\\])+/, "");
  let file = join(root, path);
  try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); } catch { file = join(root, "index.html"); }
  if (!file.startsWith(root)) { response.writeHead(403).end(); return; }
  try {
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    response.end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}/`;
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const executablePath = process.env.CHROMIUM_PATH ?? (existsSync(chrome) ? chrome : chromium.executablePath());
const browser = await chromium.launch({ executablePath, headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2, colorScheme: "dark" });
  await page.goto(origin, { waitUntil: "load" });
  await page.waitForSelector(".desk");
  await page.evaluate(() => document.fonts.ready);
  // The entrance and the one-pass preview finish after ~2.6s; the card shows the desk at rest.
  await page.waitForTimeout(3600);
  const desk = await page.locator(".desk").screenshot({ type: "png" });
  await page.close();

  const shot = `data:image/png;base64,${Buffer.from(desk).toString("base64")}`;
  // 1152 wide inside 1200 leaves 24px either side, the same margin the page uses at this width.
  const card = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: "dark" });
  await card.setContent(`<!doctype html><meta charset="utf-8"><style>
    html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#07090d}
    body{display:grid;place-items:center;background:
      radial-gradient(680px 420px at 50% 46%,rgba(255,107,74,.07),transparent 72%) no-repeat,
      repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 48px),
      repeating-linear-gradient(rgba(255,255,255,.035) 0 1px,transparent 1px 48px)}
    img{width:1152px;height:auto;display:block}
  </style><img src="${shot}" alt="">`);
  await card.waitForFunction(() => document.images[0]?.complete);
  const png = await card.screenshot({ type: "png" });
  await writeFile(target, png);
  console.log(`public/og-card.png ${png.readUInt32BE(16)} × ${png.readUInt32BE(20)}, ${(png.length / 1024).toFixed(0)}KB`);
} finally {
  await browser.close();
  server.close();
}
