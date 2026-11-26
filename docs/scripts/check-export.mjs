// Checks the static export (what Netlify serves) in a real browser: every page hydrates without a
// console error or page error, in every theme and saved-preference state. `next dev` and
// `next start` render through a server and hide what only static HTML shows (React error 418, a
// hydration mismatch, threw on every page of the deployed site while the dev tests passed).
//
// Usage: npm run check:export                     build the export into .next-check-export, check it, delete it
//        npm run check:export -- --no-build       check an existing export (default dir .next-export)
//        npm run check:export -- --dist .next-export --keep    build into that dir and keep it
//
// The pages are served the way Netlify serves them (netlify.toml): pretty URLs (/introduction is
// introduction.html), the / redirect, and the markup Netlify adds to every HTML response: a newline
// and a comment in <head> right after <meta charset>, and a script after </html>. That head text
// node is what broke hydration; a plain-HTML pass checks the unmodified files too.
//
// States (each route): light and dark system theme with nothing saved; and with saved preferences
// (theme light on a dark system at 390 wide, theme dark on a light system; sidebar sections and
// categories saved closed). Exit 1 on any error.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { DOCS, loadPlaywright } from "./tests/_lib.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const argVal = (name) => (args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : undefined);
const build = !flag("--no-build");
const DIST = argVal("--dist") ?? (build ? ".next-check-export" : ".next-export");
const keep = flag("--keep") || !build;
const distPath = path.join(DOCS, DIST);
const CONCURRENCY = Number(argVal("--concurrency") ?? 4);

/* ---------- build ---------- */

if (build) {
  console.log(`build: NEXT_OUTPUT=export NEXT_DIST_DIR=${DIST} next build`);
  rmSync(distPath, { recursive: true, force: true });
  const r = spawnSync("npx", ["next", "build"], { cwd: DOCS, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", env: { ...process.env, NEXT_OUTPUT: "export", NEXT_DIST_DIR: DIST } });
  if (r.status !== 0) {
    console.error(r.stdout, r.stderr);
    console.error("check:export: the static export build failed");
    process.exit(1);
  }
}
if (!existsSync(path.join(distPath, "introduction.html"))) {
  console.error(`check:export: no static export in ${DIST} (introduction.html missing). Run without --no-build.`);
  process.exit(1);
}

/* ---------- routes: every HTML page in the export ---------- */

function htmlFiles(dir, rel = "") {
  return readdirSync(dir).flatMap((name) => {
    const abs = path.join(dir, name);
    const r = rel ? `${rel}/${name}` : name;
    if (statSync(abs).isDirectory()) return name === "_next" ? [] : htmlFiles(abs, r);
    return name.endsWith(".html") ? [r] : [];
  });
}
// index.html is the / redirect (netlify.toml redirects / to /introduction before it is served).
const routes = htmlFiles(distPath)
  .filter((f) => f !== "index.html")
  .map((f) => "/" + f.replace(/\.html$/, ""))
  .sort();

/* ---------- server: Netlify-like ---------- */

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".md": "text/markdown; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff" };
// What Netlify adds to each HTML response (seen on the deployed site).
const HOST_HEAD = '\n<!-- This site is hosted on Netlify (check:export emulates the comment Netlify adds here). -->';
const HOST_TAIL = '\n<script async src="/__host/hud.js"></script>\n';
function inject(html) {
  return html.replace(/(<meta charSet="utf-8"\/>)/i, `$1${HOST_HEAD}`).replace(/<\/html>\s*$/, `</html>${HOST_TAIL}`);
}
function resolveFile(urlPath) {
  const p = path.normalize(path.join(distPath, urlPath));
  if (!p.startsWith(distPath)) return null;
  for (const c of [p, `${p}.html`, path.join(p, "index.html")]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const plain = url.searchParams.has("plain-html");
  const pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") {
    res.writeHead(301, { location: "/introduction" + url.search });
    return res.end();
  }
  if (pathname === "/__host/hud.js") {
    res.writeHead(200, { "content-type": "text/javascript" });
    return res.end("");
  }
  const file = resolveFile(pathname);
  const status = file ? 200 : 404;
  const served = file ?? path.join(distPath, "404.html");
  let body = await readFile(served);
  const type = TYPES[path.extname(served)] ?? "application/octet-stream";
  if (type.startsWith("text/html") && !plain) body = inject(body.toString("utf8"));
  res.writeHead(status, { "content-type": type });
  res.end(body);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

/* ---------- states ---------- */

// Every sidebar section and category saved closed (the current page's own reopen on arrival).
const navIds = await (async () => {
  const html = await readFile(path.join(distPath, "introduction.html"), "utf8");
  return [...new Set([...html.matchAll(/data-nav-group="([^"]+)"/g)].map((m) => m[1]))];
})();
const navClosed = JSON.stringify(Object.fromEntries(navIds.map((id) => [id, false])));
const STATES = [
  { name: "light, plain HTML", colorScheme: "light", width: 1440, plain: true },
  { name: "light", colorScheme: "light", width: 1440 },
  { name: "dark", colorScheme: "dark", width: 1440 },
  { name: "saved light + nav closed (dark system, 390)", colorScheme: "dark", width: 390, storage: { "rssb-docs-theme": "light", "rssb-docs-nav-open": navClosed } },
  { name: "saved dark + nav closed (light system)", colorScheme: "light", width: 1440, storage: { "rssb-docs-theme": "dark", "rssb-docs-nav-open": navClosed } },
];

/* ---------- run ---------- */

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const jobs = STATES.flatMap((state) => routes.map((route) => ({ state, route })));
const results = [];

async function runJob({ state, route }) {
  const ctx = await browser.newContext({ viewport: { width: state.width, height: 900 }, colorScheme: state.colorScheme, deviceScaleFactor: 1 });
  if (state.storage) await ctx.addInitScript((s) => Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)), state.storage);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  try {
    const res = await page.goto(base + route + (state.plain ? "?plain-html" : ""), { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 60000) });
    if (route !== "/404" && res?.status() !== 200) errors.push(`HTTP ${res?.status()}`);
    await page.waitForTimeout(250);
    // The pre-paint state matched and was handed over: the stored theme is on <html>, and the
    // sidebar's pre-paint style is gone once React renders the stored map.
    const after = await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), navStyle: !!document.getElementById("rssb-docs-nav-init") }));
    const want = state.storage?.["rssb-docs-theme"] ?? null;
    if (after.theme !== want) errors.push(`data-theme is ${after.theme}, expected ${want}`);
    if (after.navStyle) errors.push("the sidebar's pre-paint style (#rssb-docs-nav-init) is still in the page after hydration");
  } catch (e) {
    errors.push(`load failed: ${e.message.split("\n")[0]}`);
  }
  await ctx.close();
  results.push({ state: state.name, route, errors });
  console.log(`${errors.length ? "FAIL" : "pass"}  ${route}  [${state.name}]${errors.length ? `: ${errors.length} error(s)` : ""}`);
  for (const e of errors.slice(0, 3)) console.log(`        ${e.slice(0, 300)}`);
}

const queue = [...jobs];
await Promise.all(Array.from({ length: Math.max(1, CONCURRENCY) }, async () => {
  while (queue.length) await runJob(queue.shift());
}));
await browser.close();
server.close();
if (!keep) rmSync(distPath, { recursive: true, force: true });

const failed = results.filter((r) => r.errors.length);
console.log(`\ncheck:export: ${routes.length} routes x ${STATES.length} states = ${results.length} page loads, ${failed.length} with errors`);
for (const s of STATES) {
  const n = results.filter((r) => r.state === s.name && r.errors.length).length;
  console.log(`  ${n ? "FAIL" : "pass"}  ${s.name}: ${n} of ${routes.length} routes with errors`);
}
process.exit(failed.length ? 1 : 0);
