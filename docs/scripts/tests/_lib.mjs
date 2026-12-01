// Shared helpers for scripts/tests/*.test.mjs (run them all with npm run test:components).
// Every test file is a plain Node script: `node scripts/tests/<id>.test.mjs [baseUrl]`, exit 1 on a
// failed check. Browser tests need a docs server (the runner passes its URL) and Playwright: a
// local install, PLAYWRIGHT_PATH, or ~/.claude/skills/extract-site/node_modules/playwright.
// AXE_PATH (axe-core's axe.min.js) turns on the accessibility pass; without it axe is skipped.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const ROOT = path.join(DOCS, "..");
export const base = process.argv[2] && /^https?:/.test(process.argv[2]) ? process.argv[2] : "http://localhost:3310";

let failures = 0;
export const check = (ok, label, detail = []) => {
  if (!ok) failures++;
  console.log(`${ok ? "pass" : "FAIL"}  ${label}`);
  if (!ok) for (const d of [].concat(detail)) console.log(`        ${d}`);
  return ok;
};
export const section = (title) => console.log(`\n${title}`);
/** Print the summary and exit 1 if any check failed. */
export function done(what) {
  console.log(failures ? `\n${failures} check(s) failed in ${what}` : `\nAll ${what} checks pass`);
  process.exit(failures ? 1 : 0);
}

export async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    const candidates = [process.env.PLAYWRIGHT_PATH, path.join(os.homedir(), ".claude", "skills", "extract-site", "node_modules", "playwright")].filter(Boolean);
    const p = candidates.find((c) => existsSync(path.join(c, "index.mjs")));
    if (!p) throw new Error("Playwright not found. Install it in docs/ or set PLAYWRIGHT_PATH to a playwright package folder.");
    return import(pathToFileURL(path.join(p, "index.mjs")).href);
  }
}

/** Open a page in a fresh context. Returns { ctx, page }. */
export async function open(browser, url, { width = 1440, height = 900, colorScheme = "light", reducedMotion } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme, deviceScaleFactor: 1, ...(reducedMotion ? { reducedMotion } : {}) });
  const page = await ctx.newPage();
  await page.goto(base + url, { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 120000) });
  return { ctx, page };
}

/** Every component's meta file: [{ id, meta }]. */
export function components() {
  const dir = path.join(DOCS, "scripts", "spec-meta");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .sort()
    .map((f) => ({ id: f.replace(/\.json$/, ""), meta: JSON.parse(readFileSync(path.join(dir, f), "utf8")) }));
}

/** Every docs route in the nav: the fixed pages (lib/nav.ts) and the discovered component pages. */
export function routes() {
  const nav = readFileSync(path.join(DOCS, "lib", "nav.ts"), "utf8");
  const fixed = [...nav.matchAll(/href: "(\/[^"]+)"/g)].map((m) => m[1]);
  const comps = components().map((c) => c.meta.page).filter((p) => typeof p === "string" && p.startsWith("/components/"));
  return [...new Set([...fixed, ...comps])];
}

/**
 * Every pattern screen (app/screens/<pattern>/<example>): the keys of each pattern's _screens.ts,
 * with the device it is drawn for. Not in the nav, search, llms or sitemap.
 */
export function screenRoutes() {
  const dir = path.join(DOCS, "app", "components");
  const out = [];
  for (const id of readdirSync(dir)) {
    const file = path.join(dir, id, "_screens.ts");
    if (!existsSync(file)) continue;
    for (const m of readFileSync(file, "utf8").matchAll(/^\s+"([\w-]+)": \{[^}]*device: "(desktop|phone)"/gm)) out.push({ url: `/screens/${id}/${m[1]}`, device: m[2] });
  }
  return out;
}

/**
 * Static check of a registry component: it styles itself with RSSB preset classes, so no
 * arbitrary value where a preset class exists (bg-[color:var(--rssb-bg-surface)]), no literal
 * colour, no palette or chrome class. Uses lint:usage's own class rules.
 */
export async function registryUsesPreset(id) {
  const { lintText } = await import(pathToFileURL(path.join(DOCS, "scripts", "lint-usage.mjs")).href);
  const file = `registry/ui/${id}.tsx`;
  const text = readFileSync(path.join(DOCS, file), "utf8");
  // Lint as product code, then keep the findings that apply to a component source too.
  const KEEP = new Set(["colour-literal", "arbitrary-length", "unknown-css-var", "primitive-colour", "preset-class", "chrome-class", "unknown-class"]);
  const findings = lintText(text, `${id}.tsx`).filter((f) => KEEP.has(f.rule));
  check(findings.length === 0, `${file} uses RSSB preset classes only (no arbitrary value where a class exists, no literal, palette, primitive or chrome class)`, findings.map((f) => `${file}:${f.line} ${f.rule} ${f.message} (${f.hint})`));
}

/** axe-core on a page (both themes, desktop and mobile), when AXE_PATH is set. */
export async function axe(browser, url, { widths = [1440, 390] } = {}) {
  const axePath = process.env.AXE_PATH;
  if (!axePath || !existsSync(axePath)) {
    console.log(`skip  axe ${url}: AXE_PATH not set`);
    return;
  }
  for (const colorScheme of ["light", "dark"])
    for (const width of widths) {
      const { ctx, page } = await open(browser, url, { width, colorScheme });
      await page.addScriptTag({ path: axePath });
      const res = await page.evaluate(async () => {
        const r = await window.axe.run(document, { resultTypes: ["violations"] });
        return { version: window.axe.version, v: r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0]?.target}`) };
      });
      check(res.v.length === 0, `axe ${res.version} ${url} ${colorScheme} ${width}: ${res.v.length} violations`, res.v);
      await ctx.close();
    }
}

/** No console errors on a page, light and dark, desktop and mobile. */
export async function noConsoleErrors(browser, url) {
  for (const colorScheme of ["light", "dark"])
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme });
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(base + url, { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 120000) });
      await page.waitForTimeout(200);
      check(errors.length === 0, `${url} ${colorScheme} ${width}: ${errors.length} console errors`, errors.slice(0, 2).map((e) => e.slice(0, 160)));
      await ctx.close();
    }
}
