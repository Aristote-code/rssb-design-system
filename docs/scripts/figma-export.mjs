// Writes a component's Figma documentation page as a self-contained static folder, ready to send
// to Figma as a Code Layer (then Extract designs / Record flow turns each frame into layers).
//
// Usage (from docs/): node scripts/figma-export.mjs <id> [--base <url>] [--out <dir>] [--shots <dir>]
//   <id>     a component with a Figma page (app/figma/[id], e.g. button)
//   --base   a running docs server (default http://localhost:3310). When it does not answer, the
//            script starts `next dev` on port 3339 with its own NEXT_DIST_DIR, and stops it and
//            removes that folder when done.
//   --out    the folder to write (default <repo>/figma/<id>)
//   --shots  also screenshot every frame of the written folder (opened from disk) into this folder
//
// A page whose [data-figma-doc] carries data-figma-today="YYYY-MM-DD" is drawn with the browser's clock
// fixed to that day (a date picker's today), so its pictures do not change with the day of the export.
//
// Output: index.html (the canvas: the frame nav and the frames, no scripts), single.html (the same
// page with figma.css and every image inlined, for Figma's HTML import), figma.css (only the
// CSS rules the canvas uses, from the live page; DM Sans and DM Mono from Google Fonts) and assets/ (images).
// Icons are inline SVG inside index.html: the folder is for the RSSB Figma file only, never a
// public site (ICONS-LICENSE.md), so <repo>/figma/ is git-ignored.
//
// Playwright: docs/node_modules (npm ci), or PLAYWRIGHT_PATH (scripts/lib/browser-deps.mjs).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadPlaywright } from "./lib/browser-deps.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const ROOT = path.join(DOCS, "..");

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const id = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!id) {
  console.error("Usage: node scripts/figma-export.mjs <id> [--base <url>] [--out <dir>] [--shots <dir>]");
  process.exit(2);
}
let base = (opt("base") ?? "http://localhost:3310").replace(/\/$/, "");
const out = path.resolve(opt("out") ?? path.join(ROOT, "figma", id));
const shots = opt("shots") ? path.resolve(opt("shots")) : null;


const answers = async (url) => {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(60000) })).ok;
  } catch {
    return false;
  }
};

/* ---------- a server to read the page from ---------- */

let server = null;
const ownDist = ".next-figma-export";
if (!(await answers(`${base}/figma/${id}`))) {
  const port = 3339;
  console.log(`figma-export: ${base} does not answer; starting next dev on ${port}`);
  server = spawn("npx", ["next", "dev", "--port", String(port)], { cwd: DOCS, env: { ...process.env, NEXT_DIST_DIR: ownDist }, stdio: "ignore", detached: true });
  base = `http://localhost:${port}`;
  const t0 = Date.now();
  while (!(await answers(`${base}/figma/${id}`))) {
    if (Date.now() - t0 > 180000) throw new Error("next dev did not answer within 3 minutes");
    await new Promise((r) => setTimeout(r, 1000));
  }
}
function stopServer() {
  if (!server) return;
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch {
    /* already gone */
  }
  rmSync(path.join(DOCS, ownDist), { recursive: true, force: true });
}

/* ---------- read the live page ---------- */

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: "light", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const res = await page.goto(`${base}/figma/${id}`, { waitUntil: "networkidle", timeout: 180000 });
  if (!res?.ok()) throw new Error(`/figma/${id} answered ${res?.status()}`);
  // A page that names the day its pictures are drawn on (data-figma-today, for a component that reads
  // today from the clock) is read again with the browser's clock fixed to that day, at noon.
  const today = await page.evaluate(() => document.querySelector("[data-figma-doc]")?.getAttribute("data-figma-today") ?? null);
  if (today) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error(`data-figma-today must be YYYY-MM-DD, not ${today}`);
    await page.clock.setFixedTime(new Date(`${today}T12:00:00`));
    const again = await page.reload({ waitUntil: "networkidle", timeout: 180000 });
    if (!again?.ok()) throw new Error(`/figma/${id} answered ${again?.status()} on the second read`);
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);

  const data = await page.evaluate(() => {
    const doc = document.querySelector("[data-figma-doc]");
    if (!doc) throw new Error("no [data-figma-doc] on the page");

    // A rule is kept when one of its selectors matches the canvas (with the pointer and focus
    // pseudo-classes taken off, so :hover rules of elements on the canvas stay), or targets the
    // document itself (:root, html, body, *), where the tokens live.
    const DYNAMIC = /::?(hover|active|focus-visible|focus-within|focus|visited|before|after|placeholder|selection|marker|backdrop|file-selector-button|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g;
    const used = (selector) =>
      selector.split(",").some((part) => {
        const p = part.trim();
        if (/^(:root|html|body|\*)(?![\w-])/.test(p)) return !/^(:root|html)\.__/.test(p);
        const clean = p.replace(/:not\(:focus-visible\)/g, "").replace(DYNAMIC, "").trim() || "*";
        try {
          return doc.matches(clean) || doc.querySelector(clean) !== null;
        } catch {
          return true; // a selector this browser cannot query: keep it
        }
      });

    const keep = (rules) => {
      const outRules = [];
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule) {
          if (used(rule.selectorText)) outRules.push(rule.cssText);
        } else if (rule instanceof CSSMediaRule) {
          // Light theme only (the dark copy uses [data-theme="dark"]); no prefers-color-scheme twin.
          if (/prefers-color-scheme:\s*dark/.test(rule.conditionText)) continue;
          const inner = keep(rule.cssRules);
          if (inner.length) outRules.push(`@media ${rule.conditionText} {\n${inner.join("\n")}\n}`);
        } else if (rule instanceof CSSSupportsRule) {
          const inner = keep(rule.cssRules);
          if (inner.length) outRules.push(`@supports ${rule.conditionText} {\n${inner.join("\n")}\n}`);
        } else if (rule instanceof CSSKeyframesRule) {
          outRules.push(rule.cssText);
        } else if (typeof CSSLayerBlockRule !== "undefined" && rule instanceof CSSLayerBlockRule) {
          const inner = keep(rule.cssRules);
          if (inner.length) outRules.push(`@layer ${rule.name} {\n${inner.join("\n")}\n}`);
        } else if (rule instanceof CSSFontFaceRule || rule instanceof CSSImportRule) {
          // next/font faces point at /_next files: DM Sans comes from Google Fonts instead.
        } else if (rule.cssText) {
          outRules.push(rule.cssText);
        }
      }
      return outRules;
    };

    const css = [];
    for (const sheet of document.styleSheets) {
      try {
        css.push(...keep(sheet.cssRules));
      } catch {
        /* a cross-origin sheet: skip */
      }
    }

    // The canvas markup: no scripts, every image listed so it can be copied next to the page.
    // What Figma's HTML import gets wrong, marked on the live page (where styles are computed) and fixed on the
    // copy: it draws elements the browser does not (the hidden attribute, display none) and drops a text cut with
    // line-clamp (-webkit-box with a line clamp), such as a breadcrumb's current page.
    const HTML_NS = "http://www.w3.org/1999/xhtml";
    for (const el of doc.querySelectorAll("*")) {
      if (el.namespaceURI !== HTML_NS) continue;
      const cs = getComputedStyle(el);
      if (el.hidden || cs.display === "none") el.setAttribute("data-figma-gone", "");
      else if (cs.webkitLineClamp && cs.webkitLineClamp !== "none") el.setAttribute("data-figma-clamp", el.scrollHeight > el.clientHeight + 1 ? `${el.clientHeight}:${cs.webkitLineClamp}` : "fits");
    }
    const clone = doc.cloneNode(true);
    for (const el of doc.querySelectorAll("[data-figma-gone], [data-figma-clamp]")) el.removeAttribute("data-figma-gone"), el.removeAttribute("data-figma-clamp");
    clone.querySelectorAll("[data-figma-gone]").forEach((el) => el.remove());
    clone.querySelectorAll("[data-figma-clamp]").forEach((el) => {
      const [height, lines] = el.getAttribute("data-figma-clamp").split(":");
      el.removeAttribute("data-figma-clamp");
      // A text that fits draws as a plain block; one that is cut keeps its height (one line: with an ellipsis).
      const cut = lines ? (lines === "1" ? ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis" : `;overflow:hidden;max-height:${height}px`) : "";
      el.setAttribute("style", `${el.getAttribute("style") ?? ""};display:block;-webkit-line-clamp:none${cut}`);
    });
    clone.querySelectorAll("script, template, noscript").forEach((n) => n.remove());
    // Figma's HTML import leaves a password field's value out: draw it as the dots the browser shows.
    clone.querySelectorAll('input[type="password"]').forEach((input) => {
      const value = input.getAttribute("value");
      if (!value) return;
      input.setAttribute("type", "text");
      input.setAttribute("value", "•".repeat(value.length));
    });
    // A fieldset's legend is laid out by its own rules (shrink-to-fit, outside the flow), which Figma's import
    // turns into a centred block: the group's legend, hint and error came out in the middle. As plain blocks they
    // draw the same in the browser and import in place (only where the fieldset is a plain block, so its
    // legend does not become a flex or grid item).
    const asDiv = (el) => {
      const div = document.createElement("div");
      for (const { name, value } of el.attributes) div.setAttribute(name, value);
      div.setAttribute("data-element", el.tagName.toLowerCase());
      div.replaceChildren(...el.childNodes);
      el.replaceWith(div);
    };
    const liveSets = [...doc.querySelectorAll("fieldset")];
    [...clone.querySelectorAll("fieldset")].forEach((set, i) => {
      if (getComputedStyle(liveSets[i]).display !== "block") return;
      // A disabled fieldset disables the controls inside it (their :disabled look): say it on each control instead.
      if (set.hasAttribute("disabled")) set.querySelectorAll("input, button, select, textarea").forEach((c) => c.setAttribute("disabled", ""));
      const legend = [...set.children].find((c) => c.tagName === "LEGEND");
      if (legend) asDiv(legend);
      asDiv(set);
    });
    const images = [...new Set([...clone.querySelectorAll("img[src]")].map((img) => img.getAttribute("src")))];
    return { html: clone.outerHTML, css, images, title: document.title };
  });

  if (errors.length) console.warn(`figma-export: page errors while reading:\n  ${errors.join("\n  ")}`);

  /* ---------- write the folder ---------- */

  // Clear the old export but keep .figma/ (the link to the Figma code layer, local only) and its .gitignore.
  if (existsSync(out)) {
    for (const name of readdirSync(out)) {
      if (name === ".figma" || name === ".gitignore") continue;
      rmSync(path.join(out, name), { recursive: true, force: true });
    }
  }
  mkdirSync(path.join(out, "assets"), { recursive: true });
  let html = data.html;
  for (const src of data.images) {
    if (!src.startsWith("/")) continue;
    const name = path.basename(src.split("?")[0]);
    const r = await fetch(`${base}${src}`);
    if (!r.ok) throw new Error(`${src} answered ${r.status}`);
    writeFileSync(path.join(out, "assets", name), Buffer.from(await r.arrayBuffer()));
    html = html.split(`src="${src}"`).join(`src="assets/${name}"`);
  }
  // In-page links stay; links to the docs site point at its path only (not served from this folder).
  const fonts = `:root { --font-dm-sans: "DM Sans"; }\nhtml, body { margin: 0; background: var(--rssb-bg-muted); }`;
  writeFileSync(path.join(out, "figma.css"), `/* Generated by docs/scripts/figma-export.mjs ${id}: the CSS the canvas uses. Do not edit. */\n${fonts}\n${data.css.join("\n")}\n`);
  writeFileSync(
    path.join(out, "index.html"),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1600">
<meta name="robots" content="noindex, nofollow">
<title>${data.title.replace(/</g, "&lt;")}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="figma.css">
</head>
<body>
${html}
</body>
</html>
`,
  );
  // single.html: the same page with figma.css and every image inlined, for Figma's HTML import.
  const MIME = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };
  let single = readFileSync(path.join(out, "index.html"), "utf8").replace('<link rel="stylesheet" href="figma.css">', () => `<style>\n${readFileSync(path.join(out, "figma.css"), "utf8")}</style>`);
  for (const name of readdirSync(path.join(out, "assets"))) {
    const type = MIME[path.extname(name).toLowerCase()] ?? "application/octet-stream";
    const uri = `data:${type};base64,${readFileSync(path.join(out, "assets", name)).toString("base64")}`;
    single = single.split(`src="assets/${name}"`).join(`src="${uri}"`);
  }
  writeFileSync(path.join(out, "single.html"), single);
  console.log(`figma-export: wrote ${path.relative(process.cwd(), out) || out} (index.html, single.html, figma.css, ${data.images.length} asset(s), ${data.css.length} CSS rules)`);

  /* ---------- check the folder on its own, and screenshot each frame ---------- */

  const check = await browser.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: "light", deviceScaleFactor: 1 });
  const p2 = await check.newPage();
  const outside = [];
  p2.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith("file:") && !u.startsWith("data:") && !/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)) outside.push(u);
  });
  await p2.goto(pathToFileURL(path.join(out, "index.html")).href, { waitUntil: "networkidle" });
  await p2.evaluate(() => document.fonts.ready);
  const frames = await p2.$$eval("[data-frame]", (els) => els.map((e) => ({ name: e.getAttribute("data-frame"), w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })));
  const font = await p2.evaluate(() => document.fonts.check('16px "DM Sans"'));
  const mono = await p2.evaluate(async () => {
    // Google serves a font in unicode-range slices; load the Latin one before asking whether it is there.
    const loaded = (await document.fonts.load('14px "DM Mono"')).length > 0;
    const els = [...document.querySelectorAll("[data-figma-doc] code, [data-figma-doc] pre, [data-figma-doc] .font-mono")];
    const off = els.filter((e) => !getComputedStyle(e).fontFamily.startsWith('"DM Mono"')).length;
    return { count: els.length, off, loaded };
  });
  console.log(`figma-export: the folder opens on its own: ${frames.length} frames (${frames.map((f) => `${f.name} ${Math.round(f.w)}x${Math.round(f.h)}`).join(", ")}); DM Sans ${font ? "loaded" : "NOT loaded"}; DM Mono ${mono.loaded ? "loaded" : "NOT loaded"} on ${mono.count - mono.off} of ${mono.count} code elements; requests outside the folder and Google Fonts: ${outside.length ? outside.join(", ") : "none"}`);
  if (shots) {
    mkdirSync(shots, { recursive: true });
    for (const f of frames) {
      const file = path.join(shots, `${f.name}.png`);
      await p2.locator(`[data-frame="${f.name}"]`).screenshot({ path: file });
      console.log(`  ${path.relative(process.cwd(), file)}`);
    }
    const canvas = path.join(shots, "canvas.png");
    await p2.screenshot({ path: canvas, fullPage: true });
    console.log(`  ${path.relative(process.cwd(), canvas)}`);
  }
  await check.close();
  await ctx.close();
} finally {
  await browser.close();
  stopServer();
}
