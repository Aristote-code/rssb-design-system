// Shared helpers for scripts/tests/*.test.mjs (run them all with npm run test:components).
// Every test file is a plain Node script: `node scripts/tests/<id>.test.mjs [baseUrl]`, exit 1 on a
// failed check. Browser tests need a docs server (the runner passes its URL), Playwright and
// axe-core: both devDependencies of docs/, found by scripts/lib/browser-deps.mjs (PLAYWRIGHT_PATH
// and AXE_PATH override them). axe always runs, with the WCAG 2.2 A and AA rules (AXE_TAGS).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { AXE_EXCEPTIONS, AXE_TAGS, dropExceptions, loadPlaywright, requireAxePath } from "../lib/browser-deps.mjs";

export { AXE_TAGS, loadPlaywright };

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

/**
 * Run axe-core (WCAG 2.2 A and AA: AXE_TAGS) in an open page and fail on any violation, printing the
 * rule id, every failing selector (up to 5) and the page. include: a selector to limit the run to (an
 * open overlay); disable: { "<rule-id>": "<one-line reason>" } turns a rule off for this run only.
 * The per-element exceptions in AXE_EXCEPTIONS (scripts/lib/browser-deps.mjs) apply to every run.
 */
export async function axeCheck(page, label, { include = null, disable = {} } = {}) {
  if (!(await page.evaluate(() => Boolean(window.axe)))) await page.addScriptTag({ path: requireAxePath() });
  const rules = Object.fromEntries(Object.keys(disable).map((id) => [id, { enabled: false }]));
  const res = await page.evaluate(
    async ([sel, tags, rules, exceptions]) => {
      const r = await window.axe.run(sel ? { include: [[sel]] } : document, { runOnly: { type: "tag", values: tags }, rules, resultTypes: ["violations"] });
      const excepted = (id, n) => n.target.length === 1 && exceptions.some((x) => x.rule === id && document.querySelector(n.target[0])?.matches(x.selector));
      return {
        version: window.axe.version,
        v: r.violations.map((x) => ({ id: x.id, impact: x.impact, help: x.help, nodes: x.nodes.map((n) => ({ target: n.target.join(" "), excepted: excepted(x.id, n) })) })),
      };
    },
    [include, AXE_TAGS, rules, AXE_EXCEPTIONS],
  );
  res.v = dropExceptions(res.v).map((x) => ({ ...x, targets: x.nodes.map((n) => n.target) }));
  const where = page.url().replace(/^https?:\/\/[^/]+/, "");
  const lines = res.v.map((x) => `${x.id} (${x.impact}, ${x.targets.length}): ${x.targets.slice(0, 5).join(" | ")}${x.targets.length > 5 ? " | ..." : ""} on ${where}: ${x.help}`);
  const off = Object.keys(disable);
  check(res.v.length === 0, `axe ${res.version} ${label}: ${res.v.length} violations${off.length ? ` (off for this run: ${off.join(", ")})` : ""}`, lines);
  return res.v;
}

/** axe-core on a page (WCAG 2.2 A and AA), light and dark, desktop and mobile. */
export async function axe(browser, url, { widths = [1440, 390] } = {}) {
  for (const colorScheme of ["light", "dark"])
    for (const width of widths) {
      const { ctx, page } = await open(browser, url, { width, colorScheme });
      await axeCheck(page, `${url} ${colorScheme} ${width}`);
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
