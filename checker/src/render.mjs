// Render engine: opens a URL (a local server or a deployed app) or a local HTML file in Chromium
// (Playwright) and measures the running screen against the tokens and the render rules:
//   render/off-token-colour   computed colours that are not a token of the theme (nearest token named)
//   render/off-scale-spacing  padding and gaps off the spacing tokens
//   render/off-scale-radius   corner radii off the radius tokens
//   render/off-scale-type     font sizes off the type styles
//   render/control-height     controls not 36, 40 or 48 tall, or two heights in one row (size parity)
//   global/small-touch-targets, global/low-contrast, global/heading-outline, global/skip-link,
//   global/no-focus-ring, global/stacked-overlays, global/mixed-card-titles, global/missing-lang,
//   pattern/list-no-pagination, pattern/list-no-empty-state, and axe (axe/<id>) when AXE_PATH is set.
// The screen is measured once the network is quiet and nothing is loading (no aria-busy content).
// The DS values come from tokens/tokens.json and docs/app/tokens.css; nothing is typed in here.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DOCS, ROOT } from "./paths.mjs";
import { finding } from "./findings.mjs";

export async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    const candidates = [process.env.PLAYWRIGHT_PATH, path.join(DOCS, "node_modules", "playwright"), path.join(os.homedir(), ".claude", "skills", "extract-site", "node_modules", "playwright")].filter(Boolean);
    const p = candidates.find((c) => existsSync(path.join(c, "index.mjs")));
    if (!p) throw new Error("Playwright not found. Install it, or set PLAYWRIGHT_PATH to a playwright package folder.");
    return import(pathToFileURL(path.join(p, "index.mjs")).href);
  }
}

/** The token values the page is measured against, for one theme. */
export function tokenValues(theme = "light") {
  const tokens = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
  const byName = new Map(tokens.color.tokens.map((t) => [t.name, t]));
  const resolve = (n, th) => {
    const v = byName.get(n).value[th];
    const m = /^\{(.+)\}$/.exec(v);
    return m ? resolve(m[1], th) : v.toLowerCase();
  };
  const colours = tokens.color.tokens.map((t) => ({ name: t.name, hex: resolve(t.name, theme), semantic: /^(text|bg|border|icon)-/.test(t.name) }));
  const css = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
  const start = css.indexOf(":root {");
  const root = css.slice(start, css.indexOf("\n}", start));
  const px = (re) => [...new Set([...root.matchAll(re)].map((m) => Number(m[1])))].sort((a, b) => a - b);
  return {
    colours,
    spacing: [0, ...px(/--rssb-[\w-]+:\s*(-?\d+(?:\.\d+)?)px;/g)],
    space: tokens.spacing.tokens.filter((t) => t.name.startsWith("space-")).map((t) => parseFloat(t.value)),
    radius: tokens.radius.tokens.map((t) => parseFloat(t.value)),
    typeSizes: px(/--rssb-type-[\w-]+-size:\s*(\d+(?:\.\d+)?)px;/g),
    controls: tokens.spacing.tokens.filter((t) => /^control-(sm|md|lg)-height$/.test(t.name)).map((t) => parseFloat(t.value)),
  };
}

// ---- colour maths ---------------------------------------------------------------------------
export function parseColour(s) {
  s = String(s).trim().toLowerCase();
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  m = /^rgba?\(([^)]+)\)$/.exec(s);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  m = /^color\(srgb ([^)]+)\)$/.exec(s);
  if (m) {
    const p = m[1].split(/[\s/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 };
  }
  return null;
}
const toHex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("") + (c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, "0") : "");
function lab({ r, g, b }) {
  const f = (v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [f(r), f(g), f(b)];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const Y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const k = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * k(Y) - 16, 500 * (k(X) - k(Y)), 200 * (k(Y) - k(Z))];
}
export function deltaE(a, b) {
  const [l1, a1, b1] = lab(a);
  const [l2, a2, b2] = lab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) + Math.abs((a.a ?? 1) - (b.a ?? 1)) * 100;
}
export function nearestToken(colour, colours) {
  let best = null;
  for (const t of colours) {
    const c = parseColour(t.hex);
    if (!c) continue;
    const d = deltaE(colour, c);
    if (!best || d < best.d - 1e-9 || (Math.abs(d - best.d) < 1e-9 && t.semantic && !best.t.semantic)) best = { t, d };
  }
  return best;
}
const lum = ({ r, g, b }) => {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const blend = (top, bottom) => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a), b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });

// ---- the measurement that runs in the page ----------------------------------------------------
/* eslint-disable no-undef */
function collect({ scope, spacing = [] }) {
  const onScale = (v) => spacing.some((x) => Math.abs(x - v) <= 0.5);
  /* A cell flush with a bordered frame (a Table's first and last cells, a toolbar inside a Card)
     pads the step minus the frame's edge, so the content sits on the step from the outer edge: per
     side, the border width of the ancestor whose inner edge this element touches (0 when none). */
  const SIDES = ["Top", "Right", "Bottom", "Left"];
  const frameEdges = (el, s, r) =>
    SIDES.map((k) => {
      const p = parseFloat(s[`padding${k}`]);
      if (!(p > 0) || onScale(p)) return 0;
      const own = { Top: r.top, Right: r.right, Bottom: r.bottom, Left: r.left }[k];
      for (let a = el.parentElement, d = 0; a && d < 8; a = a.parentElement, d++) {
        const as = getComputedStyle(a);
        const bw = as[`border${k}Style`] === "none" ? 0 : parseFloat(as[`border${k}Width`]);
        if (!(bw > 0)) continue;
        const ar = a.getBoundingClientRect();
        const inner = { Top: ar.top + bw, Right: ar.right - bw, Bottom: ar.bottom - bw, Left: ar.left + bw }[k];
        if (Math.abs(inner - own) <= 1) return bw;
      }
      return 0;
    });
  /* The height a finger can hit: the box, or a transparent ::before / ::after that stretches the
     target past it (a selectable Tag, a Link at sm), whichever is taller. */
  const hitHeight = (el, h) =>
    ["::before", "::after"].reduce((best, pseudo) => {
      const ps = getComputedStyle(el, pseudo);
      if (ps.content === "none" || ps.content === "normal" || ps.display === "none" || ps.pointerEvents === "none" || !/absolute|fixed/.test(ps.position)) return best;
      return Math.max(best, parseFloat(ps.height) || 0);
    }, h);
  const roots = scope ? [...document.querySelectorAll(scope)] : [document.body];
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0;
  };
  const sel = (el) => {
    const parts = [];
    let e = el;
    for (let i = 0; e && e.nodeType === 1 && i < 4; i++) {
      let p = e.tagName.toLowerCase();
      if (e.id) {
        parts.unshift(`${p}#${e.id}`);
        break;
      }
      const rssb = e.getAttribute("data-rssb");
      if (rssb) p += `[data-rssb="${rssb}"]`;
      else if (typeof e.className === "string" && e.className.trim()) p += "." + e.className.trim().split(/\s+/).slice(0, 2).map((c) => CSS.escape(c)).join(".");
      parts.unshift(p);
      e = e.parentElement;
    }
    return parts.join(" > ");
  };
  const all = roots.flatMap((r) => (scope ? [...r.querySelectorAll("*")] : [r, ...r.querySelectorAll("*")])).filter((el) => !el.closest("svg") || el.tagName.toLowerCase() === "svg");
  const els = [];
  for (const el of all) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    // effective background: first non-transparent background up the tree, blended
    const bgs = [];
    // Text drawn on a gradient (an Avatar's letter, a brand surface) cannot be measured from
    // background colours: npm run check:contrast checks it against every stop of the token.
    let onGradient = false;
    for (let e = el; e; e = e.parentElement) {
      const es = getComputedStyle(e);
      const b = es.backgroundColor;
      bgs.push(b);
      if (/gradient\(/.test(es.backgroundImage)) {
        onGradient = true;
        break;
      }
      if (!/rgba\(0, 0, 0, 0\)|transparent/.test(b) && !/,\s*0\.\d+\)$/.test(b)) break;
    }
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute("role");
    const control = /^(button|select|textarea)$/.test(tag) || (tag === "input" && !/^(checkbox|radio|hidden|range|color|file)$/.test(el.type)) || role === "button" || role === "combobox" || (tag === "a" && el.getAttribute("data-rssb") === "button");
    els.push({
      sel: sel(el),
      tag,
      role,
      // a control with no fill and no edge reads as text (a sort header, an inline toggle): it is
      // not one of the bordered or filled controls size parity is about
      control: control && !el.closest('[role="menu"],[role="listbox"]') && !(/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) && !["Top", "Right", "Bottom", "Left"].some((k) => parseFloat(s[`border${k}Width`]) > 0) && s.boxShadow === "none"),
      linkButton: /\bunderline\b/.test(el.className?.toString?.() ?? "") || el.getAttribute("data-variant") === "link",
      disabled: el.matches(":disabled,[aria-disabled=true]"),
      ownText,
      text: ownText ? el.textContent.trim().slice(0, 40) : "",
      color: s.color,
      bg: s.backgroundColor,
      bgs,
      onGradient,
      borders: ["Top", "Right", "Bottom", "Left"].filter((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none").map((k) => s[`border${k}Color`]),
      outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 ? s.outlineColor : null,
      fill: null,
      padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat),
      frameEdges: frameEdges(el, s, r),
      gap: [s.rowGap, s.columnGap].map((g) => (g === "normal" ? 0 : parseFloat(g))).filter((g) => !Number.isNaN(g)),
      display: s.display,
      radius: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(parseFloat),
      fontSize: parseFloat(s.fontSize),
      fontWeight: Number(s.fontWeight),
      // layout size (offsetWidth/Height), so a screen drawn scaled down in a frame keeps its real size
      rect: { x: r.x, y: r.y, w: el.offsetWidth || r.width, h: el.offsetHeight || r.height },
      hitH: control ? hitHeight(el, el.offsetHeight || r.height) : null,
      parentSel: el.parentElement ? sel(el.parentElement) : "",
    });
  }
  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible).map((h) => ({ level: Number(h.tagName[1]), text: h.textContent.trim().slice(0, 50), size: getComputedStyle(h).fontSize, weight: getComputedStyle(h).fontWeight, sel: sel(h), inScope: roots.some((r) => r.contains(h)), view: roots.findIndex((r) => r.contains(h)), inCard: !!h.closest('[data-rssb="card"],[data-rssb="table-toolbar"],[data-rssb="chart"]') && !h.closest('[data-rssb="empty-state"],[data-rssb="stat-card"],[data-rssb="alert"]') }));
  const mains = [...document.querySelectorAll("main,[role=main]")];
  const links = [...document.querySelectorAll('a[href^="#"]')].slice(0, 5).map((a) => ({ href: a.getAttribute("href"), text: a.textContent.trim() }));
  // An open modal (a Drawer, a Modal) puts focus guards first in the body: they are not the page's first stop.
  const firstFocusable = [...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].find((e) => !e.disabled && !e.hasAttribute("data-radix-focus-guard"));
  const tables = roots.flatMap((r) => [...r.querySelectorAll("table")]).map((t) => {
    const scopeEl = t.closest('[data-rssb="table"]') ?? t.parentElement;
    const area = t.closest("section,article,main,[data-rssb=card]") ?? document.body;
    return {
      sel: sel(t),
      rows: t.tBodies[0] ? t.tBodies[0].rows.length : 0,
      head: !!t.tHead,
      emptyText: !!scopeEl?.querySelector('[data-rssb="empty-state"]'),
      pagination: !!area.querySelector('nav[aria-label*="agination" i],nav[aria-label*="pages" i],[data-rssb="pagination"]') || [...area.querySelectorAll("button")].some((b) => /load more|show more/i.test(b.textContent)),
      // a "View all" link in the table's own toolbar: the short preview of a list that lives elsewhere
      viewAll: [...(t.closest('[data-rssb="table"]')?.querySelectorAll('[data-part="toolbar"] a[href],[data-part="toolbar"] [role="link"]') ?? [])].some((a) => /^view all\b/i.test(a.textContent.trim())),
    };
  });
  // A dashboard: its figures are StatCards (the dashboard pattern's signature component).
  const dashboard = !!document.querySelector('[data-rssb="stat-card"]');
  const dialogs = [...document.querySelectorAll('[role="dialog"],[role="alertdialog"],dialog[open]')].filter(visible).length;
  return { els, headings, mains: mains.length, mainFocusable: mains[0] ? mains[0].tabIndex >= -1 && mains[0].hasAttribute("tabindex") : false, mainId: mains[0]?.id ?? null, links, firstFocusable: firstFocusable ? { tag: firstFocusable.tagName.toLowerCase(), href: firstFocusable.getAttribute("href") } : null, lang: document.documentElement.lang, tables, dialogs, dashboard };
}
/* eslint-enable no-undef */

const near = (v, list, tol = 0.5) => list.some((x) => Math.abs(x - v) <= tol);

/**
 * Check a page. `target` is a URL or a local .html file. Options: scope (CSS selector of the
 * product UI, e.g. the example previews of the docs), theme, pattern, shots (a folder for
 * screenshots), widths ([1440, 390]).
 */
export async function checkPage(target, { scope = null, theme = "light", pattern = null, shots = null, label = null, browser: shared = null, axe = process.env.AXE_PATH, widths = [1440, 390] } = {}) {
  const url = /^https?:|^file:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
  const where = label ?? target;
  const T = tokenValues(theme);
  const out = [];
  const add = (rule, selector, found, expected, fix, extra = {}) => out.push(finding({ rule, file: where, selector, found, expected, fix, engine: "render", ...extra }));
  const { chromium } = shared ? { chromium: null } : await loadPlaywright();
  const browser = shared ?? (await chromium.launch());
  const shotsTaken = [];
  try {
    for (const width of widths) {
      const touch = width < 768;
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 60000) });
      // A list or chart still loading (TableLoading, a SkeletonGroup: aria-busy) is not the screen yet:
      // wait for it to finish (BUSY_TIMEOUT ms at most, then measure what is there). A loading Button
      // is busy too, but it is a control mid-action, not content still to come.
      await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]:not(button,[data-rssb="button"])'), null, { timeout: Number(process.env.BUSY_TIMEOUT ?? 10000), polling: 100 }).catch(() => {});
      await page.evaluate((th) => document.documentElement.setAttribute("data-theme", th), theme).catch(() => {});
      if (shots) {
        mkdirSync(shots, { recursive: true });
        const file = path.join(shots, `${path.basename(label ?? "page").replace(/[^\w.-]+/g, "_")}-${width}-${theme}.png`);
        await page.screenshot({ path: file, fullPage: true });
        shotsTaken.push({ width, theme, file });
      }
      const data = await page.evaluate(collect, { scope, spacing: T.spacing });
      if (width === widths[0]) desktopRules(data, T, add, pattern);
      if (touch) {
        for (const e of data.els.filter((x) => x.control && !x.linkButton && x.rect.h > 0 && (x.hitH ?? x.rect.h) < 40 && x.rect.w >= 16)) add("global/small-touch-targets", e.sel, `${e.tag} ${Math.round(e.rect.h)}px tall at ${width}`, "md (40) at least on touch screens", 'size="md" (or lg) below 768');
      }
      if (width === widths[0]) await focusRule(page, add, scope);
      if (width === widths[0] && axe && existsSync(axe)) {
        await page.addScriptTag({ content: readFileSync(axe, "utf8") });
        const res = await page.evaluate(async (sc) => (await window.axe.run(sc ? { include: [[sc]] } : document, { resultTypes: ["violations"] })).violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")), count: v.nodes.length })), scope);
        for (const v of res) add(`axe/${v.id}`, v.nodes[0], `${v.help} (${v.count} element${v.count > 1 ? "s" : ""})`, "no axe violation", `see https://dequeuniversity.com/rules/axe/4.10/${v.id}`, { severity: /critical|serious/.test(v.impact ?? "") ? "error" : "warning" });
      }
      await ctx.close();
    }
  } finally {
    if (!shared) await browser.close();
  }
  return { findings: dedupe(out), shots: shotsTaken };
}

function desktopRules(data, T, add, pattern) {
  // colours
  const seen = new Map();
  for (const e of data.els) {
    const props = [["color", e.ownText ? e.color : null], ["background", e.bg], ...e.borders.map((b) => ["border", b]), ["outline", e.outline], ["fill", e.fill && e.fill !== "none" ? e.fill : null]];
    for (const [prop, value] of props) {
      const c = value && parseColour(value);
      if (!c || c.a === 0) continue;
      const key = `${prop}|${toHex(c)}`;
      if (seen.has(key)) {
        seen.get(key).count++;
        continue;
      }
      const best = nearestToken(c, T.colours);
      const item = { e, prop, c, best, count: 1 };
      seen.set(key, item);
    }
  }
  for (const { e, prop, c, best, count } of seen.values()) {
    if (best && best.d <= 2.3) continue;
    add("render/off-token-colour", e.sel, `${prop} ${toHex(c)} on ${count} element${count > 1 ? "s" : ""}`, best ? `a token: nearest is ${best.t.name} (${best.t.hex}, ΔE ${best.d.toFixed(1)})` : "a token colour", best?.t.semantic ? `use the ${best.t.name} class for the role` : "use the semantic token for the role", { severity: "error" });
  }
  // spacing, radius, type (grouped by value)
  const group = (rule, list, found, expected, fix, severity = "warning") => {
    const by = new Map();
    for (const [e, v] of list) by.set(v, [...(by.get(v) ?? []), e]);
    for (const [v, es] of by) add(rule, es[0].sel, found(v, es.length), expected, fix, { severity });
  };
  // padding beside a 1px border is the step minus the border (a 16px button pads 15px inside its edge),
  // its own border or the edge of the bordered frame it sits flush in (a Table's 24 edge pads 23)
  const besideEdge = (e, p, i) => (e.borders.length && near(p + 1, T.spacing)) || (e.frameEdges?.[i] > 0 && near(p + e.frameEdges[i], T.spacing));
  const spacing = data.els.flatMap((e) => [...e.padding.map((p, i) => [e, besideEdge(e, p, i) ? 0 : p]), ...(/flex|grid/.test(e.display) ? e.gap.map((g) => [e, g]) : [])]).filter(([, v]) => v > 0 && !near(v, T.spacing));
  group("render/off-scale-spacing", spacing, (v, n) => `${v}px of padding or gap on ${n} element${n > 1 ? "s" : ""}`, `a spacing token (${T.space.join(", ")} px)`, "use the nearest step of the spacing scale");
  const radius = data.els.flatMap((e) => e.radius.filter((r) => r > 0 && !near(r, T.radius) && r < Math.min(e.rect.w, e.rect.h) / 2 - 0.5 && r < 999).map((r) => [e, r]));
  group("render/off-scale-radius", radius, (v, n) => `radius ${v}px on ${n} element${n > 1 ? "s" : ""}`, `rounded-sm|md|lg|xl|full (${T.radius.filter((r) => r < 999).join(", ")} px)`, "use a radius class");
  const type = data.els.filter((e) => e.ownText && !near(e.fontSize, T.typeSizes)).map((e) => [e, e.fontSize]);
  group("render/off-scale-type", type, (v, n) => `font size ${v}px on ${n} element${n > 1 ? "s" : ""}`, `a text style (${T.typeSizes.join(", ")} px)`, "use one text-<style> class");
  // control heights and size parity
  const controls = data.els.filter((e) => e.control && !e.linkButton && e.rect.w >= 16);
  const badH = controls.filter((e) => !near(e.rect.h, T.controls, 1));
  group("render/control-height", badH.map((e) => [e, Math.round(e.rect.h)]), (v, n) => `${n} control${n > 1 ? "s" : ""} ${v}px tall`, `sm ${T.controls[0]}, md ${T.controls[1]} or lg ${T.controls[2]} (size parity)`, "use the component's size prop", "error");
  const rows = new Map();
  for (const e of controls) {
    const k = `${e.parentSel}|${Math.round(e.rect.y + e.rect.h / 2)}`;
    rows.set(k, [...(rows.get(k) ?? []), e]);
  }
  for (const list of rows.values()) {
    const hs = [...new Set(list.map((e) => Math.round(e.rect.h)))];
    if (list.length > 1 && hs.length > 1) add("render/control-height", list[0].sel, `controls of ${hs.join(" and ")}px side by side`, "one height per row (size parity)", "give every control in the row the same size");
  }
  // contrast
  const contrastSeen = new Set();
  for (const e of data.els.filter((x) => x.ownText && !x.disabled && !x.onGradient)) {
    const fg = parseColour(e.color);
    if (!fg) continue;
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (const b of [...e.bgs].reverse()) {
      const c = parseColour(b);
      if (c && c.a > 0) bg = blend(c, bg);
    }
    const fgB = fg.a < 1 ? blend(fg, bg) : fg;
    const ratio = contrast(fgB, bg);
    const large = e.fontSize >= 24 || (e.fontSize >= 18.66 && e.fontWeight >= 700);
    const need = large ? 3 : 4.5;
    const key = `${toHex(fgB)}|${toHex(bg)}`;
    if (ratio < need && !contrastSeen.has(key)) {
      contrastSeen.add(key);
      add("global/low-contrast", e.sel, `"${e.text}" ${toHex(fgB)} on ${toHex(bg)} is ${ratio.toFixed(2)}:1`, `${need}:1 at least`, "use a text/background pair the token notes list");
    }
  }
  // outline: headings, main, skip link, lang, overlays, titles
  const h1 = data.headings.filter((h) => h.level === 1);
  if (h1.length !== 1) add("global/heading-outline", h1[1]?.sel ?? "html", `${h1.length} h1 on the page`, "one h1 (the PageHeader title)", h1.length ? "keep one h1" : "give the page its PageHeader");
  for (let i = 1; i < data.headings.length; i++) if (data.headings[i].level > data.headings[i - 1].level + 1) add("global/heading-outline", data.headings[i].sel, `h${data.headings[i - 1].level} then h${data.headings[i].level} ("${data.headings[i].text}")`, "no skipped heading level", `make it an h${data.headings[i - 1].level + 1}`);
  if (data.mains !== 1) add("global/heading-outline", "main", `${data.mains} <main> on the page`, "one <main> (the AppShell draws it)", "put the screen in the AppShell");
  const skip = data.firstFocusable && data.firstFocusable.tag === "a" && /^#/.test(data.firstFocusable.href ?? "");
  if (!skip) add("global/skip-link", "body", "no skip link as the first focusable element", "the AppShell's skip link to <main>", "put the screen in the AppShell");
  else if (data.mains === 1 && !data.mainFocusable) add("global/skip-link", "main", "<main> cannot take focus from the skip link", 'main with tabIndex={-1} (the AppShell sets it)', "put the screen in the AppShell");
  if (!data.lang) add("global/missing-lang", "html", "<html> without lang", '<html lang="en"> (rw, fr)', "set lang on <html>");
  if (data.dialogs > 1) add("global/stacked-overlays", '[role="dialog"]', `${data.dialogs} dialogs open at once`, "one overlay at a time", "close one before opening the next");
  // one view per scope element (each example preview is its own screen)
  for (const level of [2, 3]) for (const view of new Set(data.headings.map((h) => h.view))) {
    const styles = new Map();
    for (const h of data.headings.filter((x) => x.level === level && x.inCard && x.inScope && x.view === view)) styles.set(`${h.size}/${h.weight}`, h);
    if (styles.size > 1) add("global/mixed-card-titles", [...styles.values()][1].sel, `card and table titles (h${level}) in ${styles.size} styles: ${[...styles.keys()].join(", ")}`, "one title style per view", 'the default CardTitle size (content-bold) beside a TableToolbar title, the same style');
  }
  // A dashboard's recent records (up to five rows with View all in the table's toolbar) are a preview
  // of a list paged elsewhere: no Pagination of their own.
  const dashboard = pattern === "dashboard" || (!pattern && data.dashboard);
  for (const t of data.tables) {
    const preview = dashboard && t.rows <= 5 && t.viewAll;
    if (t.rows >= 5 && !t.pagination && !preview) add("pattern/list-no-pagination", t.sel, `a table of ${t.rows} rows with no Pagination`, "Pagination (or load more) under the rows, with the summary", "add PaginationSummary and Pagination", { severity: pattern === "list-page" ? "error" : "warning" });
    if (t.head && t.rows === 0 && !t.emptyText) add("pattern/list-no-empty-state", t.sel, "a header row over an empty body", "an EmptyState inside TableEmpty", "add TableEmpty with an EmptyState");
  }
}

async function focusRule(page, add, scope) {
  const missing = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate((sc) => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      if (sc && !el.closest(sc)) return { skip: true };
      const s = getComputedStyle(el);
      const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none");
      const label = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 30);
      return { ring, label, tag: el.tagName.toLowerCase(), id: el.id };
    }, scope);
    if (!r) break;
    if (!r.skip && !r.ring) missing.push(r);
  }
  const seen = new Set();
  for (const m of missing) {
    if (seen.has(m.label)) continue;
    seen.add(m.label);
    add("global/no-focus-ring", `${m.tag}${m.id ? "#" + m.id : ""}`, `no visible focus on "${m.label}"`, "the focus ring (focus-visible:focus-ring)", "keep the component's focus ring");
  }
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((f) => {
    const k = `${f.rule}|${f.selector}|${f.found}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
