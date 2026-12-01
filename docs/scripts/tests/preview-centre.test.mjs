// Every example sits in the middle of its preview frame, as on AlignUI and Untitled
// (docs/_review/t15/measurements.md). On every component and foundation page, at 1440 and 390, the
// painted content of each Preview panel (text, controls, icons, anything with a fill (a gradient too), edge or
// shadow) has the same room on its left and right, within 2px. A block meant to fill the frame (a
// table, a toolbar) passes the same check because it spans the frame.
//
// A PageHeader that spans a full-width example also passes at any width: its title starts at the
// start edge and, with no line under it, nothing painted reaches the end edge.
//
// At 390 a block that fills the frame (minus its padding) also passes: its text wraps inside it as
// in a product. Nothing painted may reach into a preview's padding or past it at 390.
//
// A static check comes first: no page sets an example's width itself (no data-example attribute,
// no local half / full / wide / phone / forced helper); widths come from ExampleWidth
// (components/docs/ExampleWidth.tsx) only.
//
// Run one page: PREVIEW_PAGES=/components/checkbox node scripts/tests/preview-centre.test.mjs <base>
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { DOCS, base, check, done, loadPlaywright, open, routes, section } from "./_lib.mjs";

/**
 * Previews that are allowed off centre, with the reason. Key: "<route>#<example id>" (the id of the
 * Example's H3, "hero" for the preview under the page title). Keep this empty unless an example is
 * off centre on purpose.
 */
const EXCEPTIONS = {};

const TOLERANCE = 2;
// PREVIEW_PAGES=/components/checkbox,/components/radio narrows the run while working on a page.
const only = process.env.PREVIEW_PAGES?.split(",").filter(Boolean);
const pages = routes().filter((u) => (u.startsWith("/components/") || u.startsWith("/foundations/")) && (!only || only.includes(u)));

/**
 * In the page: measure every preview panel. Returns [{ id, gapL, gapR, width, box, overflow }].
 *
 * The content box is the union of what is painted: text, form controls, images and icons, and any
 * element with a fill, an edge or a shadow. Three rules keep it honest:
 * - visually hidden text (sr-only) and anything clipped away does not count;
 * - text that wraps counts at the width of its line box (its block), because it fills that block:
 *   a block that fills the frame at 390 is centred even when its last line is short;
 * - a box that scrolls sideways (a matrix or table wider than a phone) counts as its own box.
 */
function measure() {
  const out = [];
  const panels = [...document.querySelectorAll("[data-preview-frame] > [role=tabpanel]")].filter((p) => !p.hidden);
  for (const panel of panels) {
    const section = panel.closest("section[aria-labelledby]");
    const id = section ? section.getAttribute("aria-labelledby") : "hero";
    const pr = panel.getBoundingClientRect();
    const cs = getComputedStyle(panel);
    // The panel's content box: inside its padding.
    const box = { left: pr.left + parseFloat(cs.paddingLeft), right: pr.right - parseFloat(cs.paddingRight) };
    const rects = [];
    const clipped = (s, r) => s.clip === "rect(0px, 0px, 0px, 0px)" || s.clipPath === "inset(50%)" || (s.overflow === "hidden" && r.width <= 1);
    // Horizontal clip of an element by itself and its ancestors up to the panel (scroll boxes, overflow hidden).
    const clipOf = (el) => {
      let l = -Infinity;
      let r = Infinity;
      for (let a = el; a && a !== panel; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (s.overflowX !== "visible") {
          const ar = a.getBoundingClientRect();
          l = Math.max(l, ar.left);
          r = Math.min(r, ar.right);
        }
      }
      return { l, r };
    };
    const hiddenByAncestor = (el) => {
      for (let a = el; a && a !== panel; a = a.parentElement) if (clipped(getComputedStyle(a), a.getBoundingClientRect())) return true;
      return false;
    };
    const push = (r, el) => {
      if (r.width < 2 || r.height < 1) return; // a 1px rule (a tab line, a divider) is painted content
      const c = clipOf(el);
      const left = Math.max(r.left, c.l);
      const right = Math.min(r.right, c.r);
      if (right - left >= 1) rects.push({ left, right });
    };
    // The block a run of text sits in: its content box is the line box width.
    const blockOf = (el) => {
      for (let a = el; a && a !== panel; a = a.parentElement) if (!getComputedStyle(a).display.startsWith("inline") && getComputedStyle(a).display !== "contents") return a;
      return el;
    };
    const contentRect = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      const l = r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft);
      const rr = r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight);
      return { left: l, right: rr, width: rr - l, height: r.height };
    };
    const skip = new Set();
    const walker = document.createTreeWalker(panel, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => ([...skip].some((s) => s.contains(n)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !el.checkVisibility({ visibilityProperty: true }) || hiddenByAncestor(el)) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const lines = [...range.getClientRects()].filter((r) => r.width >= 1);
        const tops = new Set(lines.map((r) => Math.round(r.top)));
        if (tops.size > 1) push(contentRect(blockOf(el)), blockOf(el));
        else for (const r of lines) push(r, el);
        continue;
      }
      const el = n;
      if (!el.checkVisibility({ visibilityProperty: true })) continue;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (clipped(s, r)) {
        skip.add(el);
        continue;
      }
      if ((s.overflowX === "auto" || s.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 1) {
        push(r, el.parentElement ?? el);
        skip.add(el);
        continue;
      }
      const paints =
        ["INPUT", "TEXTAREA", "SELECT", "IMG", "BUTTON"].includes(el.tagName) ||
        el instanceof SVGSVGElement ||
        (s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent") ||
        s.backgroundImage.includes("gradient") ||
        ["Top", "Right", "Bottom", "Left"].some((side) => parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && s[`border${side}Color`] !== "rgba(0, 0, 0, 0)") ||
        s.boxShadow !== "none";
      if (paints) push(r, el);
    }
    if (!rects.length) continue;
    const left = Math.min(...rects.map((r) => r.left));
    const right = Math.max(...rects.map((r) => r.right));
    // Overflow: anything painted into the frame's padding or beyond it, or a panel that scrolls sideways.
    const overflow = panel.scrollWidth > panel.clientWidth + 1 || left < box.left - 0.5 || right > box.right + 0.5;
    // The example block (components/docs/ExampleWidth.tsx) fills the frame: at 390 every block wider
    // than a phone's frame does, and its text wraps inside it as in a product.
    const blocks = [...panel.children].filter((c) => c.classList.contains("docs-example"));
    const fills = blocks.length > 0 && blocks.every((b) => {
      const r = b.getBoundingClientRect();
      return Math.abs(r.left - box.left) <= 2 && Math.abs(r.right - box.right) <= 2;
    });
    // A PageHeader is a full-width row whose title starts at the start edge. It has no line under it
    // (divider is off by default), so nothing painted reaches the end edge unless it has actions:
    // when the header itself spans a block that fills the frame, the preview is laid out as intended.
    const startAligned = fills && blocks.every((b) => {
      const h = b.querySelector('[data-rssb="page-header"]');
      if (!h) return false;
      const hr = h.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      return Math.abs(hr.left - br.left) <= 2 && Math.abs(hr.right - br.right) <= 2;
    });
    out.push({ id, gapL: left - box.left, gapR: box.right - right, width: right - left, box: box.right - box.left, overflow, fills, startAligned, widths: blocks.map((b) => b.dataset.exampleWidth) });
  }
  return out;
}

section("ONE WIDTH SYSTEM (static)");
{
  const files = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir)) {
      const p = path.join(dir, f);
      if (statSync(p).isDirectory()) {
        if (f !== "fixtures" && f !== "_examples") walk(p);
      } else if (f.endsWith(".tsx")) files.push(p);
    }
  };
  walk(path.join(DOCS, "app", "components"));
  walk(path.join(DOCS, "app", "foundations"));
  const hits = [];
  for (const file of files) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (/data-example=|const (half|full|wide|phone|forced) = \(/.test(line)) hits.push(`${path.relative(DOCS, file)}:${i + 1} ${line.trim().slice(0, 100)}`);
      });
  }
  check(hits.length === 0, `no page sets an example's width itself; every example width comes from ExampleWidth (${files.length} files)`, hits.slice(0, 10));
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const seenExceptions = new Set();

for (const width of [1440, 390]) {
  section(`PREVIEWS CENTRED AT ${width} (${pages.length} pages)`);
  for (const url of pages) {
    const { ctx, page } = await open(browser, url, { width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    const all = await page.evaluate(measure);
    const off = [];
    const over = [];
    for (const m of all) {
      const key = `${url}#${m.id}`;
      // At 390 a block that fills the frame is centred by definition (the brief for narrow screens).
      const centred = Math.abs(m.gapL - m.gapR) <= TOLERANCE || (width === 390 && m.fills) || m.startAligned;
      if (!centred) {
        if (EXCEPTIONS[key]) seenExceptions.add(key);
        else off.push(`${m.id}: left ${m.gapL.toFixed(1)}, right ${m.gapR.toFixed(1)} (content ${m.width.toFixed(0)} of ${m.box.toFixed(0)})`);
      }
      if (m.overflow) over.push(m.id);
    }
    check(off.length === 0, `${width} ${url}: every preview (${all.length}) is centred in its frame`, off);
    if (width === 390) check(over.length === 0, `${width} ${url}: nothing sticks out of a preview's content box`, over);
    await ctx.close();
  }
}

section("EXCEPTIONS");
for (const key of Object.keys(EXCEPTIONS)) check(seenExceptions.has(key), `${key} is still off centre (${EXCEPTIONS[key]}); remove the exception if it is not`);
if (!Object.keys(EXCEPTIONS).length) check(true, "no preview is off centre on purpose");

await browser.close();
done(`preview centring (${base})`);
