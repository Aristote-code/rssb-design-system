// Shared Node helpers for the visual QA scripts (sweep, baseline, diff, self-test, report).
// Tooling, not product code: plain Node + Playwright, reusing scripts/tests/_lib.mjs.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DOCS, components, loadPlaywright, routes } from "../tests/_lib.mjs";

export { DOCS, loadPlaywright };
export const QA = path.dirname(fileURLToPath(import.meta.url));
export const OUT = path.join(DOCS, "_review", "qa");
export const CROPS = path.join(OUT, "crops");
export const RULES_JS = path.join(QA, "sweep-rules.browser.js");
/** Paths written into findings are relative to the repository root, as the brief's format says. */
export const rel = (abs) => path.relative(path.join(DOCS, ".."), abs).split(path.sep).join("/");

export const VIEWPORTS = { 1440: { width: 1440, height: 900 }, 390: { width: 390, height: 844 } };
export const THEMES = ["light", "dark"];
/** One fixed instant for Date.now() so anything that prints a date or a countdown is stable. */
export const FIXED_TIME = new Date("2026-01-15T09:00:00Z");

/** Every rule the sweep runs, with its default severity and tolerance (printed in the report). */
export const RULES = {
  "align-edge": { severity: "error", tolerance: "start edges within 1px; flags a block 2–16px off its container's content edge (or the edge most siblings share), measured from the first thing it paints; aligned-to-a-sibling's-label indents, centred and list children excluded" },
  "grid-4": { severity: "error (padding, gap, vertical margin, one-line control height) / warn (content-driven heights, space measured between stacked siblings, docs chrome, the browser's 1px cell padding)", tolerance: "0.5px; 2px allowed (space-2); a 1px border counts with its padding; heights ≤ 64 of controls, data-rssb boxes and icons" },
  "gap-consistency": { severity: "error", tolerance: "gaps between 3+ repeated siblings within 1px; equal groups (a code in 3 + 3) allowed" },
  "text-clip": { severity: "error (cut off, overflow, text over text, a word alone on a line in a control) / warn (control label wraps)", tolerance: "1px; text with an ellipsis or inside a scroller is not cut off" },
  overlap: { severity: "error", tolerance: "more than 1×1px; absolute / fixed overlays excluded" },
  "focus-ring": { severity: "error", tolerance: "ring ≥ 2px, ≥ 3:1 against the background behind it, not clipped by an overflow ancestor (real Tab presses)" },
  "target-size": { severity: "error (< 24×24 and not clear of other targets) / warn (< 24×24 passing WCAG 2.5.8 by spacing only; < 40 tall at 390)", tolerance: "0.5px; inline links in sentences exempt; labels and transparent ::before / ::after count" },
  "h-scroll": { severity: "error", tolerance: "1px; the cause found by removing elements until the page fits" },
  "token-only": { severity: "error / warn (docs chrome inside a preview, the browser's 1px cell padding)", tolerance: "exact match to a resolved --rssb-* value in the same theme; padding counts with a 1px edge" },
  "contrast-rendered": { severity: "error", tolerance: "4.5:1 text, 3:1 large text (≥ 24px, or ≥ 18.66px bold), 3:1 disabled (documented); colours composed with alpha and opacity" },
  console: { severity: "error (console error, page error, HTTP error) / warn (console warning)", tolerance: "none" },
};

// ---------------------------------------------------------------------------------------------
// The matrix: pages × viewports × themes
// ---------------------------------------------------------------------------------------------
/** Component pages, their fixtures pages, and foundation pages. PAGES=/a,/b narrows the run. */
export function qaPages() {
  const all = routes();
  const comp = all.filter((u) => u.startsWith("/components/"));
  const fixtures = components()
    .filter((c) => existsSync(path.join(DOCS, "app", "components", c.id, "fixtures", "page.tsx")))
    .map((c) => `/components/${c.id}/fixtures`);
  const found = all.filter((u) => u.startsWith("/foundations/"));
  let pages = [...comp, ...fixtures, ...found];
  const only = process.env.PAGES?.split(",").map((s) => s.trim()).filter(Boolean);
  if (only) pages = pages.filter((p) => only.some((o) => p === o || (o.endsWith("*") && p.startsWith(o.slice(0, -1)))));
  return pages;
}
export function qaMatrix() {
  const vws = (process.env.QA_VIEWPORTS ?? "1440,390").split(",").map(Number).filter((v) => VIEWPORTS[v]);
  const themes = (process.env.QA_THEMES ?? "light,dark").split(",").filter((t) => THEMES.includes(t));
  const out = [];
  for (const page of qaPages()) for (const viewport of vws) for (const theme of themes) out.push({ page, viewport, theme });
  return out;
}

/** Every --rssb-* variable name in tokens.css (resolved in the page per theme). */
export function tokenNames() {
  const css = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
  return [...new Set([...css.matchAll(/(--rssb-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))];
}

/** Docs-only (chrome) class names, from lint:usage's own list: elements carrying one are docs chrome. */
export async function chromeClasses() {
  try {
    const { loadContext } = await import(new URL("../lint-usage.mjs", import.meta.url).href);
    return [...loadContext().chromeClasses];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------------------------
async function up(base) {
  try {
    return (await fetch(base + "/introduction", { signal: AbortSignal.timeout(5000) })).ok;
  } catch {
    return false;
  }
}
const portTaken = (port) =>
  new Promise((resolve) => {
    const s = net.connect({ port, host: "127.0.0.1" });
    s.once("connect", () => (s.destroy(), resolve(true)));
    s.once("error", () => resolve(false));
  });
/**
 * The docs server to test: QA_BASE or a URL argument; else the server on :3310 when it answers;
 * else `next dev` on :3360 (into .next-build, as test:components does), stopped at the end.
 */
export async function ensureServer(tag = "qa") {
  const arg = process.argv.slice(2).find((a) => /^https?:\/\//.test(a));
  const given = arg || process.env.QA_BASE;
  if (given) return { base: given.replace(/\/$/, ""), stop: () => {} };
  if (await up("http://localhost:3310")) {
    console.log(`${tag}: using the server already on http://localhost:3310`);
    return { base: "http://localhost:3310", stop: () => {} };
  }
  const port = 3360;
  if (await portTaken(port)) {
    console.error(`${tag}: :${port} is taken; set QA_BASE=<url> to a running docs server`);
    process.exit(2);
  }
  console.log(`${tag}: starting next dev on http://localhost:${port}`);
  const child = spawn(path.join(DOCS, "node_modules", ".bin", "next"), ["dev", "--port", String(port)], {
    cwd: DOCS,
    stdio: "ignore",
    detached: true,
    env: { ...process.env, NEXT_DIST_DIR: ".next-build" },
  });
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 180; i++) {
    if (await up(url)) return { base: url, stop: () => process.kill(-child.pid, "SIGTERM") };
    await new Promise((r) => setTimeout(r, 1000));
  }
  process.kill(-child.pid, "SIGTERM");
  console.error(`${tag}: next dev did not answer within 180s`);
  process.exit(2);
}

/** Compile every page once (next dev builds on first request), a few at a time. */
export async function warm(base, pages, n = 4) {
  const q = [...pages];
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (q.length) {
        const p = q.shift();
        try {
          await fetch(base + p, { signal: AbortSignal.timeout(240000) });
        } catch {
          /* the sweep reports it */
        }
      }
    }),
  );
}

// ---------------------------------------------------------------------------------------------
// Deterministic pages
// ---------------------------------------------------------------------------------------------
export const STILL_CSS = `*, *::before, *::after {
  animation-duration: 0s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important;
  animation-play-state: paused !important; transition: none !important; caret-color: transparent !important;
  scroll-behavior: auto !important; }`;

/**
 * Open a URL deterministically: reduced motion, fixed Date, no animations or transitions, caret
 * hidden, fonts loaded. Collects console errors / warnings and page errors in `logs`.
 */
export async function openPage(browser, base, url, { viewport = 1440, theme = "light", still = true } = {}) {
  const ctx = await browser.newContext({ viewport: VIEWPORTS[viewport], colorScheme: theme, reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const logs = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") logs.push({ type: m.type(), text: m.text(), at: m.location()?.url ?? "" });
  });
  page.on("pageerror", (e) => logs.push({ type: "pageerror", text: String(e?.stack || e).split("\n")[0], at: "" }));
  await page.clock.setFixedTime(FIXED_TIME);
  const res = await page.goto(base + url, { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 180000) });
  if (still) await page.addStyleTag({ content: STILL_CSS });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(250);
  return { ctx, page, logs, status: res?.status() ?? 0 };
}

// ---------------------------------------------------------------------------------------------
// Findings
// ---------------------------------------------------------------------------------------------
export const hash = (s, n = 10) => createHash("sha1").update(s).digest("hex").slice(0, n);
/** Stable id from what the finding is (not where it was seen): rule, page, example, selector, message. */
export const findingKey = (f) => [f.rule, f.page, f.example ?? "", f.selector ?? "", f.message].join("|");
export const findingId = (f) => `${f.rule}-${hash(findingKey(f), 8)}`;

/** Crop the element of a finding: 24px of context, the element boxed in red. Returns the path or null. */
export async function crop(page, f, id) {
  if ((f.el === null || f.el === undefined) && !f.rect) return null;
  mkdirSync(CROPS, { recursive: true });
  const file = path.join(CROPS, `${id}.png`);
  try {
    const ok = await page.evaluate(([i, r]) => window.__qa.cropBox(i, r), [f.el ?? null, f.rect ?? null]);
    if (!ok) return null;
    await page.locator("#__qa-crop").screenshot({ path: file, animations: "disabled", caret: "hide", timeout: 15000 });
    await page.evaluate(() => window.__qa.cropClear());
    return rel(file);
  } catch {
    await page.evaluate(() => window.__qa?.cropClear()).catch(() => {});
    return null;
  }
}

export function writeJson(file, data) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}
export const readJson = (file, fallback) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback);

/** Run async jobs with a fixed number of workers. */
export async function pool(items, n, fn) {
  const q = items.map((x, i) => [x, i]);
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (q.length) {
        const [x, i] = q.shift();
        await fn(x, i);
      }
    }),
  );
}

// ---------------------------------------------------------------------------------------------
// Rule drivers shared by the sweep and the self-test
// ---------------------------------------------------------------------------------------------
const FOCUS_STEPS = { preview: 60, fixture: 250, article: 250 };
/**
 * focus-ring: Tab through every scope of the page with real key presses; `onFinding(raw)` is
 * awaited while the element still has focus (so its crop shows the ring, or the lack of one).
 */
export async function focusWalk(page, onFinding) {
  const scopes = await page.evaluate(() => window.__qa.scopes());
  for (let i = 0; i < scopes.length; i++) {
    if (!(await page.evaluate((n) => window.__qa.focusStart(n), i))) continue;
    for (let step = 0; step < FOCUS_STEPS[scopes[i].kind]; step++) {
      await page.keyboard.press("Tab");
      const r = await page.evaluate(() => window.__qa.focusStep());
      if (r.done) break;
      if (r.finding) await onFinding(r.finding);
    }
    await page.keyboard.press("Escape").catch(() => {});
  }
}
/** console: one raw finding per console error / warning / page error collected by openPage. */
export function consoleFindings(logs, base = "") {
  return logs.map((l) => ({
    rule: "console",
    severity: l.type === "warning" ? "warn" : "error",
    message: `${l.type === "pageerror" ? "page error" : `console ${l.type}`}: ${l.text.replace(/\s+/g, " ").slice(0, 300)}`,
    measured: l.at ? `at ${base ? l.at.replace(base, "") : l.at}` : l.type,
    expected: "no console errors or warnings",
  }));
}

