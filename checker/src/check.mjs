// One engine for the CLI and the MCP server: collect the files, run the static rules, and the
// render rules when asked (a URL, an .html file, or a .tsx screen rendered to HTML first).
import { existsSync, globSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkText, lintUsage } from "./static.mjs";
import { checkPage } from "./render.mjs";
import { renderTsx } from "./render-tsx.mjs";

export const CODE = /\.(tsx|jsx|ts|js|mjs|css)$/;
export const isUrl = (s) => /^https?:\/\//.test(s);

/** Files under the given paths (files, folders, globs), minus the ones lint-usage skips. */
export async function collectFiles(targets) {
  const { excludedReason } = await lintUsage();
  const files = new Set();
  for (const t of targets) {
    if (isUrl(t)) continue;
    if (existsSync(t) && statSync(t).isFile()) files.add(path.resolve(t));
    else if (existsSync(t) && statSync(t).isDirectory()) globSync("**/*", { cwd: t }).map((f) => path.resolve(t, f)).filter((f) => CODE.test(f) || f.endsWith(".html")).forEach((f) => files.add(f));
    else globSync(t).filter((f) => CODE.test(f) || f.endsWith(".html")).forEach((f) => files.add(path.resolve(f)));
  }
  const skipped = [];
  const keep = [];
  for (const f of [...files].sort()) {
    const reason = excludedReason(path.relative(process.cwd(), f)) ?? excludedReason(f);
    if (reason) skipped.push({ file: f, reason });
    else keep.push(f);
  }
  return { files: keep, skipped };
}

/**
 * Check targets. options: { render, pattern, scope, theme, shots, axe, label(f) }.
 * Returns { findings, files, urls, skipped, shots }.
 */
export async function check(targets, options = {}) {
  const { files, skipped } = await collectFiles(targets);
  const urls = targets.filter(isUrl);
  const findings = [];
  const shots = [];
  const show = (f) => options.label?.(f) ?? path.relative(process.cwd(), f);
  for (const f of files) {
    if (f.endsWith(".html")) continue;
    for (const x of await checkText(readFileSync(f, "utf8"), show(f), { pattern: options.pattern })) findings.push(x);
  }
  const pages = [...urls.map((u) => ({ target: u, label: u })), ...files.filter((f) => f.endsWith(".html")).map((f) => ({ target: f, label: show(f) }))];
  if (options.render) {
    const tmp = mkdtempSync(path.join(os.tmpdir(), "rssb-"));
    for (const [i, f] of files.filter((x) => /\.(tsx|jsx)$/.test(x)).entries()) {
      try {
        const out = path.join(tmp, `${i}-${path.basename(f).replace(/\W+/g, "_")}.html`);
        await renderTsx(f, { out, theme: options.theme });
        pages.push({ target: out, label: show(f) });
      } catch (e) {
        findings.push({ rule: "render/not-rendered", severity: "warning", where: show(f), found: `could not render the screen: ${String(e.message).split("\n")[0]}`, expected: "a default export that renders", fix: "check the render rules on the running app (rssb check <url>)", file: show(f), line: null, engine: "render", kind: "render", autofix: false });
      }
    }
  }
  if (pages.length) {
    const { loadPlaywright } = await import("./render.mjs");
    const { chromium } = await loadPlaywright();
    const browser = await chromium.launch();
    try {
      for (const p of pages) {
        const r = await checkPage(p.target, { scope: options.scope, theme: options.theme, pattern: options.pattern ?? null, shots: options.shots, label: p.label, browser, axe: options.axe });
        findings.push(...r.findings);
        shots.push(...r.shots.map((s) => ({ ...s, label: p.label })));
      }
    } finally {
      await browser.close();
    }
  }
  return { findings, files, urls, skipped, shots };
}
