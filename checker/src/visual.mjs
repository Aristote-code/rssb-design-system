// The visual guard of `rssb fix`: render a screen before and after the fix and compare the measures a
// person notices first. When one gets smaller than the RSSB rule allows, or smaller than before by
// more than one step of its scale, the file's fix is rolled back and the reason reported.
//
//   title         the page title's font size (the h1, else the largest text)       RSSB minimum 18px
//   text          the median font size of the screen's text                         RSSB minimum 12px
//   controls      the smallest button, field or select height                       RSSB minimum 32px
//   card padding  the median inner padding of panels (a radius and a fill or edge)  RSSB minimum 12px
//   width         the width the content spans                                       no more than 10% narrower
//
// The minimums are the smallest RSSB values for the role: highlight-medium (the smallest title
// style), label-sm (the smallest reading size), control-sm-height, space-12.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { renderTsx } from "./render-tsx.mjs";
import { loadPlaywright, tokenValues } from "./render.mjs";

/** Measure a rendered page (a file path or URL) at one width. */
export async function measure(target, browser, { width = 1440 } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  try {
    await page.goto(/^https?:/.test(target) ? target : `file://${path.resolve(target)}`, { waitUntil: "load" });
    return await page.evaluate(() => {
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0;
      };
      const all = [...document.body.querySelectorAll("*")].filter((el) => !["SCRIPT", "STYLE", "svg", "path"].includes(el.tagName) && visible(el));
      const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const texts = all.filter(ownText);
      const size = (el) => parseFloat(getComputedStyle(el).fontSize);
      const median = (xs) => {
        if (!xs.length) return null;
        const s = [...xs].sort((a, b) => a - b);
        return s[Math.floor(s.length / 2)];
      };
      const h1 = all.find((el) => el.tagName === "H1" && ownText(el));
      const title = h1 ? size(h1) : texts.length ? Math.max(...texts.map(size)) : null;
      const controls = all.filter((el) => (el.matches("button, select, textarea, [role=button], [role=combobox], input") && !el.matches("input[type=checkbox], input[type=radio], input[type=hidden], input[type=range]")) && !el.parentElement?.closest("button"));
      const heights = controls.map((el) => el.getBoundingClientRect().height).filter((h) => h >= 8);
      const filled = (cs) => cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
      const edged = (cs) => ["Top", "Right", "Bottom", "Left"].every((s) => parseFloat(cs[`border${s}Width`]) > 0);
      const cards = all.filter((el) => {
        if (el.matches("button, input, select, textarea, a, label, span, [role=button]") || el.closest("button")) return false;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (r.width < 120 || r.height < 48 || parseFloat(cs.borderTopLeftRadius) < 4) return false;
        return (filled(cs) || edged(cs)) && el.textContent.trim().length > 0;
      });
      const pads = cards.map((el) => {
        const cs = getComputedStyle(el);
        return Math.min(parseFloat(cs.paddingTop), parseFloat(cs.paddingLeft));
      }).filter((p) => p > 0);
      const boxes = [...texts, ...controls].map((el) => el.getBoundingClientRect());
      const contentWidth = boxes.length ? Math.max(...boxes.map((b) => b.right)) - Math.min(...boxes.map((b) => b.left)) : null;
      return { title, text: median(texts.map(size)), controls: heights.length ? Math.min(...heights) : null, cardPadding: median(pads), width: contentWidth, counts: { texts: texts.length, controls: heights.length, cards: pads.length } };
    });
  } finally {
    await page.close();
  }
}

const MIN = { title: 18, text: 12, controls: 32, cardPadding: 12 };
const LABEL = { title: "page title size", text: "text size", controls: "control height", cardPadding: "card padding", width: "content width" };

/** One step below `v` on a scale (the largest value under it), or v when none is. */
function stepBelow(v, scale) {
  const under = scale.filter((x) => x < v - 0.5);
  return under.length ? Math.max(...under) : v;
}

/** The measures that got worse: [{ measure, before, after, why }]. */
export function compareMeasures(before, after) {
  const tv = tokenValues("light");
  const typeScale = [...new Set([...tv.typeSizes, 12, 14, 16, 18, 20, 24, 30, 36])].sort((a, b) => a - b);
  const spaceScale = [...new Set([...tv.space, 20, 28])].sort((a, b) => a - b);
  const controlScale = [...new Set([...tv.controls, 24, 28, 36, 44])].sort((a, b) => a - b);
  const scales = { title: typeScale, text: typeScale, controls: controlScale, cardPadding: spaceScale };
  const out = [];
  for (const k of ["title", "text", "controls", "cardPadding"]) {
    const b = before[k];
    const a = after[k];
    if (a == null || b == null) continue;
    const px = (x) => `${Math.round(x * 10) / 10}px`;
    if (a < MIN[k] - 0.5 && a < b - 0.5) out.push({ measure: k, before: b, after: a, why: `${LABEL[k]} ${px(b)} -> ${px(a)}: below the RSSB minimum of ${MIN[k]}px` });
    else if (a < stepBelow(b, scales[k]) - 0.5) out.push({ measure: k, before: b, after: a, why: `${LABEL[k]} ${px(b)} -> ${px(a)}: more than one step smaller (one step below is ${px(stepBelow(b, scales[k]))})` });
  }
  if (before.width && after.width && after.width < before.width * 0.9) out.push({ measure: "width", before: before.width, after: after.width, why: `${LABEL.width} ${Math.round(before.width)}px -> ${Math.round(after.width)}px: more than 10% narrower` });
  return out;
}

let pwCache;
/** Is Playwright there (the guard is on by default only then)? */
export async function visualAvailable() {
  if (pwCache === undefined) {
    try {
      pwCache = await loadPlaywright();
    } catch {
      pwCache = null;
    }
  }
  return !!pwCache;
}

/**
 * Render `beforeText` and `afterText` of `file` and compare them. The copies are written next to the
 * file (so its relative imports resolve) under a dot name, and removed.
 * Returns { ok, problems, before, after } or { ok: true, skipped: reason }.
 */
export async function guardFix(file, beforeText, afterText, { browser = null } = {}) {
  if (!(await visualAvailable())) return { ok: true, skipped: "Playwright not found" };
  const dir = path.dirname(path.resolve(file));
  const base = path.basename(file).replace(/\.(tsx|jsx)$/, "");
  const ext = path.extname(file);
  const tmp = mkdtempSync(path.join(os.tmpdir(), "rssb-guard-"));
  const copies = { before: path.join(dir, `.rssb-guard-${process.pid}-${base}-before${ext}`), after: path.join(dir, `.rssb-guard-${process.pid}-${base}-after${ext}`) };
  const own = !browser;
  if (own) browser = await pwCache.chromium.launch();
  try {
    const m = {};
    for (const k of ["before", "after"]) {
      writeFileSync(copies[k], k === "before" ? beforeText : afterText);
      const html = path.join(tmp, `${k}.html`);
      try {
        await renderTsx(copies[k], { out: html });
      } catch (e) {
        return { ok: true, skipped: `could not render the ${k} screen: ${String(e.message).split("\n")[0]}` };
      }
      m[k] = await measure(html, browser);
    }
    const problems = compareMeasures(m.before, m.after);
    return { ok: !problems.length, problems, before: m.before, after: m.after };
  } finally {
    for (const c of Object.values(copies)) rmSync(c, { force: true });
    rmSync(tmp, { recursive: true, force: true });
    if (own) await browser.close();
  }
}
