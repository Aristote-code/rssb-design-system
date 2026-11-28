/*
 * In-page half of the visual sweep (npm run qa:sweep). Injected into every page with
 * page.addScriptTag; defines window.__qa. Plain browser JavaScript, no imports.
 *
 * What it measures, per scope (one preview panel of a docs page, one fixtures page's <main>, or a
 * foundation page's article):
 *   align-edge, grid-4, gap-consistency, text-clip, overlap, target-size, h-scroll, token-only,
 *   contrast-rendered        static rules: __qa.run(options) returns findings
 *   focus-ring               driven from Node (real Tab presses): __qa.focusStart / __qa.focusStep
 *
 * Every finding carries `el`, an index into __qa.els, so Node can crop the element afterwards
 * (__qa.cropBox). Rects are in document coordinates.
 */
(() => {
  if (window.__qa) return;

  // ---------------------------------------------------------------------------------------------
  // Basics: styles, rects, visibility, selectors
  // ---------------------------------------------------------------------------------------------
  const S = (el) => getComputedStyle(el);
  const px = (v) => parseFloat(v) || 0;
  const R = (el) => el.getBoundingClientRect();
  const docRect = (r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height });
  const els = [];
  const reg = (el) => {
    let i = els.indexOf(el);
    if (i < 0) i = els.push(el) - 1;
    return i;
  };
  const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

  const INTERACTIVE =
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [role="slider"], [role="combobox"]';
  const isInteractive = (el) => el.matches(INTERACTIVE);
  const inSvg = (el) => el instanceof SVGElement && el.tagName.toLowerCase() !== "svg";

  // Visually hidden (sr-only) or clipped to nothing, by the element or an ancestor.
  const hiddenCache = new WeakMap();
  function srHidden(el) {
    if (!el || el === document.body || el === document.documentElement) return false;
    if (hiddenCache.has(el)) return hiddenCache.get(el);
    const s = S(el);
    const r = R(el);
    const own =
      s.clip === "rect(0px, 0px, 0px, 0px)" ||
      s.clipPath === "inset(50%)" ||
      (s.overflow === "hidden" && r.width <= 1 && r.height <= 1) ||
      (s.position === "absolute" && r.width <= 1 && r.height <= 1);
    const v = own || srHidden(el.parentElement);
    hiddenCache.set(el, v);
    return v;
  }
  function visible(el) {
    if (!el || !el.checkVisibility) return false;
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
    if (srHidden(el)) return false;
    return true;
  }
  const hasSize = (r) => r.width >= 1 && r.height >= 1;

  /** A readable, mostly stable CSS path, anchored at the nearest example, case or id. */
  function selector(el) {
    if (!el || el.nodeType !== 1) return null;
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && e !== document.body; e = e.parentElement) {
      if (e.dataset && e.dataset.example) {
        parts.unshift(`[data-example="${e.dataset.example}"]`);
        break;
      }
      if (e.dataset && e.dataset.case) {
        parts.unshift(`[data-case="${e.dataset.case}"]`);
        break;
      }
      if (e.id && /^[A-Za-z][\w-]*$/.test(e.id) && !/^_?R_/.test(e.id)) {
        parts.unshift(`#${e.id}`);
        break;
      }
      let s = e.tagName.toLowerCase();
      if (e.dataset && e.dataset.rssb) s += `[data-rssb="${e.dataset.rssb}"]`;
      else if (e.getAttribute("role")) s += `[role="${e.getAttribute("role")}"]`;
      const p = e.parentElement;
      if (p) {
        const same = [...p.children].filter((c) => c.tagName === e.tagName);
        if (same.length > 1) s += `:nth-of-type(${same.indexOf(e) + 1})`;
      }
      parts.unshift(s);
      if (parts.length > 9) break;
    }
    return parts.join(" > ");
  }

  /** Short human name for messages: tag, data-rssb, a few words of text. */
  function nameOf(el) {
    if (!el || el.nodeType !== 1) return "?";
    const t = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim();
    const tag = el.tagName.toLowerCase() + (el.dataset && el.dataset.rssb ? `[${el.dataset.rssb}]` : "");
    return t ? `${tag} "${t.length > 40 ? t.slice(0, 40) + "…" : t}"` : tag;
  }

  // ---------------------------------------------------------------------------------------------
  // Colour maths
  // ---------------------------------------------------------------------------------------------
  function parseColour(c) {
    if (!c) return null;
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
    const s = c.match(/color\(srgb ([^)]+)\)/);
    if (s) {
      const p = s[1].split(/[\s/]+/).filter(Boolean).map(Number);
      return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1];
    }
    return null;
  }
  /** a over b (b opaque). */
  const over = (a, b) => [a[0] * a[3] + b[0] * (1 - a[3]), a[1] * a[3] + b[1] * (1 - a[3]), a[2] * a[3] + b[2] * (1 - a[3]), 1];
  const mix = (a, b, t) => [a[0] * t + b[0] * (1 - t), a[1] * t + b[1] * (1 - t), a[2] * t + b[2] * (1 - t), 1];
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const contrast = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  function canvasColour() {
    for (const el of [document.documentElement, document.body]) {
      const c = parseColour(S(el).backgroundColor);
      if (c && c[3] > 0.99) return c;
    }
    return matchMedia("(prefers-color-scheme: dark)").matches ? [18, 18, 18, 1] : [255, 255, 255, 1];
  }

  /**
   * The rendered colours of an element's text and of what is behind it: backgrounds composed
   * from the canvas down, alpha included, and every ancestor's opacity applied to both.
   * Returns { fg, bg, unresolved } (unresolved: a gradient or image behind the text).
   */
  function rendered(el, colourProp = "color", pseudo) {
    const chain = [];
    for (let e = el; e; e = e.parentElement) chain.unshift(e);
    let B = canvasColour();
    const levels = [];
    let unresolved = null;
    for (const e of chain) {
      const s = S(e);
      const o = px(s.opacity);
      if (o < 1) levels.push({ o, base: B.slice() });
      if (s.backgroundImage && s.backgroundImage !== "none" && e !== document.documentElement && e !== document.body) unresolved = e;
      const bg = parseColour(s.backgroundColor);
      if (bg && bg[3] > 0) B = over(bg, B);
    }
    const raw = parseColour(pseudo ? getComputedStyle(el, pseudo)[colourProp] : S(el)[colourProp]) || [0, 0, 0, 1];
    let fg = over(raw, B);
    let bg = B;
    for (let i = levels.length - 1; i >= 0; i--) {
      fg = mix(fg, levels[i].base, levels[i].o);
      bg = mix(bg, levels[i].base, levels[i].o);
    }
    return { fg, bg, unresolved };
  }

  // ---------------------------------------------------------------------------------------------
  // Scopes: what each page's rules look at
  // ---------------------------------------------------------------------------------------------
  /**
   * kind "preview": one visible Preview panel; example = its ExampleWidth id (or the section id).
   * kind "fixture": a fixtures page's <main>; example = the element's [data-case] or section label.
   * kind "article": a foundation page's article (docs chrome around RSSB specimens): layout rules
   * only (no token-only, grid-4: the chrome uses AlignUI's own measurements on purpose).
   */
  function scopes() {
    const panels = [...document.querySelectorAll("[data-preview-frame] > [role=tabpanel]")].filter((p) => !p.hidden);
    if (panels.length)
      return panels.map((root) => {
        const section = root.closest("section[aria-labelledby]");
        const ex = root.querySelector("[data-example]");
        return { root, kind: "preview", frame: root.parentElement, example: (ex && ex.dataset.example) || (section ? section.getAttribute("aria-labelledby") : "hero") };
      });
    if (/\/fixtures\/?$/.test(location.pathname)) {
      const main = document.querySelector("main");
      return main ? [{ root: main, kind: "fixture", frame: main, example: null }] : [];
    }
    const art = document.querySelector("main article") || document.querySelector("main");
    return art ? [{ root: art, kind: "article", frame: art, example: null }] : [];
  }
  function exampleOf(el, scope) {
    if (scope.kind === "preview") return scope.example;
    const c = el.closest && el.closest("[data-case]");
    if (c) return c.dataset.case;
    const sec = el.closest && el.closest("section[aria-label], section[aria-labelledby]");
    if (sec && scope.root.contains(sec)) return sec.getAttribute("aria-label") || sec.getAttribute("aria-labelledby");
    return null;
  }

  /** Every element under a scope root (root excluded), skipping SVG internals. */
  function elementsIn(root) {
    const out = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => (inSvg(n) || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = walk.nextNode(); n; n = walk.nextNode()) out.push(n);
    return out;
  }
  /** Visible text nodes under a root, with their parent element. */
  function textNodesIn(root) {
    const out = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || inSvg(el) || el.closest("svg, script, style, template, noscript")) continue;
      if (!visible(el)) continue;
      out.push(n);
    }
    return out;
  }
  const lineRects = (node) => {
    const r = document.createRange();
    r.selectNodeContents(node);
    return [...r.getClientRects()].filter((x) => x.width >= 1 && x.height >= 1);
  };
  const directText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());

  /** Positioned out of flow (absolute/fixed) itself or by an ancestor below `stop`. */
  function outOfFlow(el, stop) {
    for (let e = el; e && e !== stop; e = e.parentElement) {
      const p = S(e).position;
      if (p === "absolute" || p === "fixed") return e;
    }
    return null;
  }

  /** Paints something: a fill, an edge, a shadow, or is replaced content. */
  function hasBox(el) {
    const s = S(el);
    const bg = parseColour(s.backgroundColor);
    if (bg && bg[3] > 0.02) return true;
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      const c = parseColour(s[`border${side}Color`]);
      if (px(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && c && c[3] > 0.02) return true;
    }
    if (s.boxShadow && s.boxShadow !== "none" && shadowLayers(s.boxShadow).length) return true;
    if (s.backgroundImage && s.backgroundImage !== "none") return true;
    return false;
  }
  const REPLACED = /^(IMG|SVG|svg|INPUT|SELECT|TEXTAREA|VIDEO|CANVAS|IFRAME|PICTURE)$/;
  /** A text field without a look of its own, inside a field box that draws it. */
  const bareField = (el) => /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !hasBox(el);
  /** A bare field's padding sits inside its field box's edge: that edge counts with it. */
  const boxEdge = (el, side) => {
    if (!bareField(el)) return 0;
    for (let a = el.parentElement, i = 0; a && i < 3; a = a.parentElement, i++) if (hasBox(a)) return px(S(a)[`border${side}Width`]);
    return 0;
  };
  /** The browser's own 1px table-cell padding (Tailwind's preflight does not reset it). */
  const uaCellPadding = (el, side) => /^(TD|TH)$/.test(el.tagName) && Math.abs(px(S(el)[`padding${side}`]) - 1) < 0.01;
  /** Docs chrome inside a preview (state tables, chips): carries a docs-only class (lint:usage's list). */
  let chromeSet = new Set();
  const isChrome = (el) => {
    const cl = el.classList;
    if (!cl) return false;
    for (const c of cl) if (chromeSet.has(c)) return true;
    return false;
  };

  /** Flatten display:contents; keep visible, in-flow, sized element children. */
  function flowChildren(el) {
    const out = [];
    for (const c of el.children) {
      if (inSvg(c) || /^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName)) continue;
      const s = S(c);
      if (s.display === "contents") {
        out.push(...flowChildren(c));
        continue;
      }
      if (s.display === "none" || s.position === "absolute" || s.position === "fixed") continue;
      if (!visible(c) || !hasSize(R(c))) continue;
      out.push(c);
    }
    return out;
  }

  /**
   * The painted horizontal extent of an element: the left of its first painted thing (text line,
   * replaced content or a box with a fill / edge / shadow) and the right of its last. Out-of-flow
   * descendants and visually hidden ones do not count. Also returns where its first text starts
   * (the label line, used to accept a hint aligned to a label after an icon or a control).
   */
  function paintedExtent(el) {
    let left = Infinity;
    let right = -Infinity;
    let textLeft = Infinity;
    const visit = (e) => {
      if (!visible(e)) return;
      const s = S(e);
      if (s.position === "absolute" || s.position === "fixed") return;
      const r = R(e);
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !hasBox(e)) {
        // A field without a look of its own (inside a field box): its text starts at its padding.
        const cb = contentBox(e);
        left = Math.min(left, cb.left);
        right = Math.max(right, cb.right);
        textLeft = Math.min(textLeft, cb.left);
        return;
      }
      if (REPLACED.test(e.tagName) || hasBox(e)) {
        if (hasSize(r)) {
          left = Math.min(left, r.left);
          right = Math.max(right, r.right);
        }
        if (REPLACED.test(e.tagName)) return;
      }
      for (const n of e.childNodes) {
        if (n.nodeType === 3 && n.textContent.trim()) {
          for (const lr of lineRects(n)) {
            left = Math.min(left, lr.left);
            right = Math.max(right, lr.right);
            textLeft = Math.min(textLeft, lr.left);
          }
        } else if (n.nodeType === 1 && !inSvg(n)) visit(n);
      }
    };
    visit(el);
    return left === Infinity ? null : { left, right, textLeft: textLeft === Infinity ? null : textLeft };
  }

  const contentBox = (el) => {
    const r = R(el);
    const s = S(el);
    return {
      left: r.left + px(s.borderLeftWidth) + px(s.paddingLeft),
      right: r.right - px(s.borderRightWidth) - px(s.paddingRight),
      top: r.top + px(s.borderTopWidth) + px(s.paddingTop),
      bottom: r.bottom - px(s.borderBottomWidth) - px(s.paddingBottom),
    };
  };
  /** The box of an element's ::before / ::after, when it is drawn and absolutely positioned. */
  function pseudoRect(el, ps) {
    const p = getComputedStyle(el, ps);
    if (!p.content || p.content === "none" || p.content === "normal" || p.display === "none") return null;
    if (p.position !== "absolute" && p.position !== "fixed") return null;
    let cb = el;
    while (cb && cb !== document.body && S(cb).position === "static") cb = cb.parentElement;
    const c = R(cb || document.body);
    const cs = S(cb || document.body);
    const pl = c.left + px(cs.borderLeftWidth);
    const pt = c.top + px(cs.borderTopWidth);
    const pr = c.right - px(cs.borderRightWidth);
    const pb = c.bottom - px(cs.borderBottomWidth);
    const isPx = (v) => /px$/.test(v);
    const left = isPx(p.left) ? pl + px(p.left) : null;
    const right = isPx(p.right) ? pr - px(p.right) : null;
    const top = isPx(p.top) ? pt + px(p.top) : null;
    const bottom = isPx(p.bottom) ? pb - px(p.bottom) : null;
    const width = left !== null && right !== null ? right - left : px(p.width);
    const height = top !== null && bottom !== null ? bottom - top : px(p.height);
    const l = left ?? (right !== null ? right - width : R(el).left);
    const t = top ?? (bottom !== null ? bottom - height : R(el).top);
    return { left: l, top: t, right: l + width, bottom: t + height, width, height };
  }
  const kr0 = (el) => R(el);
  const vOverlap = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);

  /** Children that begin a row: nothing beside them on their left. */
  function rowStarters(kids) {
    const rs = kids.map((k) => ({ k, r: R(k) }));
    return rs.filter(({ r }) => !rs.some((o) => o.r !== r && o.r.left < r.left - 0.5 && vOverlap(o.r, r) > Math.min(o.r.height, r.height) * 0.5)).map((x) => x.k);
  }

  // ---------------------------------------------------------------------------------------------
  // Token sets (resolved in the current theme)
  // ---------------------------------------------------------------------------------------------
  let tokenCache = null;
  function tokens(names) {
    if (tokenCache) return tokenCache;
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-9999px;top:0;width:10px;height:10px;";
    document.body.appendChild(host);
    const p1 = document.createElement("div");
    const p2 = document.createElement("div");
    p1.style.color = "rgb(1, 2, 3)";
    p2.style.color = "rgb(4, 5, 6)";
    const c1 = document.createElement("span");
    const c2 = document.createElement("span");
    p1.appendChild(c1);
    p2.appendChild(c2);
    host.append(p1, p2);
    const colours = new Map();
    const lengths = new Map();
    const shadows = new Map();
    const shadowLayerSet = new Set();
    for (const name of names) {
      // Colour: valid when it does not fall back to the inherited colour.
      c1.style.color = `var(${name})`;
      c2.style.color = `var(${name})`;
      const a = getComputedStyle(c1).color;
      if (a === getComputedStyle(c2).color) colours.set(normColour(a), name);
      c1.style.color = "";
      c2.style.color = "";
      // Length (resolved px), via padding.
      c1.style.paddingLeft = `var(${name})`;
      const l = getComputedStyle(c1).paddingLeft;
      const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      if (/px$/.test(l) && raw && !/^#|rgb|color\(/.test(raw) && !/,/.test(raw)) {
        if (!lengths.has(name)) lengths.set(name, px(l));
      }
      c1.style.paddingLeft = "";
      if (/shadow/.test(name)) {
        c1.style.boxShadow = `var(${name})`;
        const sh = getComputedStyle(c1).boxShadow;
        if (sh && sh !== "none") {
          const layers = shadowLayers(sh);
          shadows.set(layers.join(", "), name);
          layers.forEach((x) => shadowLayerSet.add(x));
        }
        c1.style.boxShadow = "";
      }
    }
    host.remove();
    const len = (re) => new Set([...lengths].filter(([n]) => re.test(n)).map(([, v]) => v));
    const spacing = new Set([0, ...len(/^--rssb-space-|padding|gap/)]);
    const radius = new Set([0, ...len(/radius/)]);
    // Type styles: --rssb-type-<style>-size / -line-height / -weight.
    const type = new Map();
    const root = getComputedStyle(document.documentElement);
    for (const n of names) {
      const m = n.match(/^--rssb-type-(.+)-size$/);
      if (!m) continue;
      const size = px(root.getPropertyValue(n));
      const lh = px(root.getPropertyValue(`--rssb-type-${m[1]}-line-height`));
      const w = px(root.getPropertyValue(`--rssb-type-${m[1]}-weight`));
      const k = `${size}/${lh}/${w}`;
      if (!type.has(k)) type.set(k, m[1]);
    }
    tokenCache = { colours, spacing, radius, shadows, shadowLayerSet, type };
    return tokenCache;
  }
  function normColour(c) {
    const p = parseColour(c);
    if (!p) return c;
    return `${Math.round(p[0])},${Math.round(p[1])},${Math.round(p[2])},${round(p[3], 2)}`;
  }
  /** Computed box-shadow → its visible layers, normalised; drops transparent / zero layers. */
  function shadowLayers(v) {
    if (!v || v === "none") return [];
    const layers = [];
    let depth = 0;
    let cur = "";
    for (const ch of v) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === "," && depth === 0) {
        layers.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    if (cur.trim()) layers.push(cur.trim());
    return layers
      .map((l) => {
        const colM = l.match(/(rgba?\([^)]*\)|color\([^)]*\))/);
        const col = colM ? parseColour(colM[1]) : [0, 0, 0, 1];
        const nums = l.replace(/(rgba?\([^)]*\)|color\([^)]*\))/, "").replace("inset", "").trim().split(/\s+/).filter(Boolean).map(px);
        const inset = /inset/.test(l);
        return { col, nums, inset };
      })
      .filter((x) => x.col[3] > 0.004 && x.nums.some((n) => n !== 0))
      .map((x) => `${x.inset ? "inset " : ""}${x.nums.join(" ")} ${normColour(`rgba(${x.col.join(",")})`)}`);
  }

  // ---------------------------------------------------------------------------------------------
  // Rules
  // ---------------------------------------------------------------------------------------------
  const onGrid = (v, step = 4) => {
    const a = Math.abs(v);
    if (a < 0.5) return true;
    if (Math.abs(a - 2) < 0.5) return true; // space-2: the scale's one half step
    const r = a % step;
    return r < 0.5 || step - r < 0.5;
  };

  function run(opts = {}) {
    const findings = [];
    const add = (scope, el, f) => {
      const r = el ? R(el) : null;
      findings.push({
        example: el ? exampleOf(el, scope) : scope.example,
        selector: el ? selector(el) : null,
        el: el ? reg(el) : null,
        rect: r ? docRect(r) : null,
        sig: el ? `${el.tagName}|${(el.dataset && el.dataset.rssb) || ""}|${el.getAttribute("role") || ""}` : "",
        ...f,
      });
    };
    const enabled = (rule) => !opts.rules || opts.rules.includes(rule);
    chromeSet = new Set(opts.chromeClasses || []);
    const tk = enabled("token-only") ? tokens(opts.tokenNames || []) : null;

    for (const scope of scopes()) {
      const { root, kind } = scope;
      const all = elementsIn(root).filter((e) => visible(e));
      const layoutRules = kind !== "article"; // token / grid rules skip docs chrome

      // 1. align-edge ---------------------------------------------------------------------------
      if (enabled("align-edge")) {
        const containers = (kind === "preview" ? all : [root, ...all]).filter((c) => {
          if (kind === "fixture" && !(c.closest("[data-case]") && c !== c.closest("[data-case]"))) return false;
          const s = S(c);
          if (s.display.startsWith("inline") && s.display !== "inline-block" && s.display !== "inline-flex" && s.display !== "inline-grid") return false;
          if (REPLACED.test(c.tagName) || c.tagName === "svg") return false;
          if (/^(UL|OL|TABLE|THEAD|TBODY|TR)$/.test(c.tagName)) return false;
          if (["center", "right", "end", "-webkit-center"].includes(s.textAlign)) return false;
          const flexRow = s.display.includes("flex") && !s.flexDirection.startsWith("column");
          const flexCol = s.display.includes("flex") && s.flexDirection.startsWith("column");
          if (flexRow && /center|end|right|space-around|space-evenly/.test(s.justifyContent)) return false;
          if (flexCol && /center|end|right/.test(s.alignItems)) return false;
          if (s.display.includes("grid") && /center|end|right/.test(s.justifyItems)) return false;
          return true;
        });
        for (const c of containers) {
          // A paragraph (its own text beside inline children) is one run of text, not a stack.
          if (directText(c)) continue;
          const kids = flowChildren(c).filter((k) => S(k).display !== "inline");
          if (!kids.length) continue;
          if (kids.length < 2 && !hasBox(c)) continue;
          const box = contentBox(c);
          const starters = rowStarters(kids);
          const info = starters
            .map((k) => {
              const ext = paintedExtent(k);
              if (!ext) return null;
              const ks = S(k);
              // A child centred on purpose (its own text-align, or equal room both sides).
              if (["center", "right", "end"].includes(ks.textAlign) && !hasBox(k)) return null;
              // A block child that spans the container (a table cell's inner div, a section
              // wrapper) sets the edge with its own padding: measure from its content box. An
              // inline-level child (a link Button) does not: its padding shows as an indent.
              // Nested wrappers that all span (a list whose rows carry the padding) pass the edge down.
              let edge = box.left;
              let span = { left: box.left, right: box.right };
              for (let e = k, i = 0; e && i < 6; i++) {
                const er = R(e);
                const isBlock = !S(e).display.startsWith("inline") && Math.abs(er.left - span.left) <= 1 && Math.abs(er.right - span.right) <= 1;
                if (!isBlock || hasBox(e)) break;
                const cb = contentBox(e);
                edge = cb.left;
                span = { left: cb.left, right: cb.right };
                const inner = flowChildren(e).filter((x) => S(x).display !== "inline");
                if (!inner.length || directText(e)) break;
                const lefts = new Set(inner.map((x) => Math.round(contentBox(x).left)));
                if (!inner.every((x) => Math.abs(R(x).left - cb.left) <= 1 && Math.abs(R(x).right - cb.right) <= 1 && !hasBox(x)) || lefts.size !== 1) break;
                e = inner[0];
              }
              const gl = ext.left - box.left;
              const gr = box.right - ext.right;
              if (gl > 1 && Math.abs(gl - gr) <= 2) return null;
              // Pushed to the end (ml-auto, a chevron at the right of its box).
              if (gr <= 1 && gl > 1) return null;
              // A control that centres its own content (a bare checkbox's 40 target round a 20
              // box): its edge is its own box.
              if (/flex|grid/.test(ks.display) && /center/.test(ks.justifyContent) && Math.abs(kr0(k).left - box.left) <= 1) return null;
              if (/^(UL|OL)$/.test(k.tagName) && ks.listStyleType !== "none") return null;
              return { k, start: ext.left - (edge - box.left), textLeft: ext.textLeft === null ? null : ext.textLeft - (edge - box.left) };
            })
            .filter(Boolean);
          if (!info.length) continue;
          // Edge most siblings share (needs two or more on it).
          const counts = new Map();
          for (const i of info) {
            const key = Math.round(i.start);
            counts.set(key, (counts.get(key) || 0) + 1);
          }
          const [modeKey, modeCount] = [...counts].sort((a, b) => b[1] - a[1])[0];
          const shared = modeCount >= 2 ? modeKey : null;
          for (const i of info) {
            const d = i.start - box.left;
            if (Math.abs(d) <= 1) continue;
            if (shared !== null && Math.abs(i.start - shared) <= 1 && Math.abs(shared - box.left) > 1 && modeCount > info.length / 2) continue;
            // Aligned with a sibling's label (after its icon or control): an intended indent.
            if (info.some((o) => o !== i && o.textLeft !== null && Math.abs(o.textLeft - i.start) <= 1)) continue;
            const ref = shared !== null && modeCount > info.length / 2 && Math.abs(shared - box.left) > 1 ? { at: shared, what: "the edge its siblings share" } : { at: box.left, what: "its container's content edge" };
            const off = i.start - ref.at;
            if (Math.abs(off) < 2 || Math.abs(off) > 16) continue;
            add(scope, i.k, {
              rule: "align-edge",
              severity: "error",
              message: `${nameOf(i.k)} starts ${round(off)}px ${off > 0 ? "in from" : "outside"} ${ref.what} (${nameOf(c)})`,
              measured: `${off > 0 ? "+" : ""}${round(off)}px`,
              expected: "0px (±1)",
              related: reg(c),
            });
          }
        }
      }

      // 2. grid-4 ---------------------------------------------------------------------------------
      if (enabled("grid-4") && layoutRules) {
        for (const el of all) {
          const s = S(el);
          const off = [];
          const ua = [];
          for (const side of ["Top", "Right", "Bottom", "Left"]) {
            const p = px(s[`padding${side}`]);
            const b = px(s[`border${side}Width`]) + boxEdge(el, side);
            if (p > 0 && !onGrid(p) && !onGrid(p + b)) (uaCellPadding(el, side) ? ua : off).push(`padding-${side.toLowerCase()} ${round(p)}${b ? ` (+${b} border)` : ""}`);
          }
          if (/flex|grid/.test(s.display)) {
            for (const g of ["rowGap", "columnGap"]) {
              const v = px(s[g]);
              if (s[g] !== "normal" && v > 0 && !onGrid(v)) off.push(`${g === "rowGap" ? "row-gap" : "column-gap"} ${round(v)}`);
            }
          }
          // Vertical margins only: horizontal ones resolve auto centring to odd pixel values.
          for (const side of ["Top", "Bottom"]) {
            const m = px(s[`margin${side}`]);
            if (m !== 0 && !onGrid(m)) off.push(`margin-${side.toLowerCase()} ${round(m)}`);
          }
          const r = R(el);
          // Heights of what is drawn: a control, a box (badge, card row, field box), an icon. A text
          // part (a hint) or a bare field inside its box is not a component of its own.
          const component = !bareField(el) && (isInteractive(el) || (hasBox(el) && el.dataset && el.dataset.rssb) || el.tagName === "svg" || el.tagName === "IMG");
          // A part that fills its box's height (a field's action button) takes that box's height.
          const fillsBox = () => {
            if (hasBox(el)) return false;
            for (let a = el.parentElement, i = 0; a && i < 3; a = a.parentElement, i++)
              if (hasBox(a)) {
                const as = S(a);
                return Math.abs(R(a).height - px(as.borderTopWidth) - px(as.borderBottomWidth) - r.height) <= 0.5;
              }
            return false;
          };
          let contentHeight = false;
          // An inline element inside a sentence (a text Link) takes the line height of its text, not a box height.
          if (component && r.height <= 64 && s.display !== "inline" && !el.matches("a[href]:not([data-rssb])") && !fillsBox()) {
            const inner = r.height - px(s.borderTopWidth) - px(s.borderBottomWidth);
            if (!onGrid(r.height) && !onGrid(inner)) {
              off.push(`height ${round(r.height)}`);
              // Text on more than one line (a label over a description): the height follows the
              // content, so it is a warning; a one-line control off the grid is an error.
              const tops = new Set();
              for (const n of textNodesIn(el)) for (const l of lineRects(n)) tops.add(Math.round(l.top));
              contentHeight = tops.size > 1;
            }
          }
          const chrome = isChrome(el);
          if (off.length)
            add(scope, el, {
              rule: "grid-4",
              severity: chrome || (contentHeight && off.length === 1) ? "warn" : "error",
              message: `${chrome ? "docs chrome: " : ""}${nameOf(el)}: ${[...off, ...ua].join(", ")} not on the 4px grid`,
              measured: [...off, ...ua].join(", "),
              expected: "multiples of 4px (2px allowed as space-2; 1px borders counted with the padding)",
            });
          else if (ua.length)
            add(scope, el, {
              rule: "grid-4",
              severity: "warn",
              message: `${nameOf(el)}: the browser's default 1px cell padding is not reset`,
              measured: ua.join(", "),
              expected: "padding on the spacing scale (0, or a space token)",
            });
        }
        // Space between stacked siblings, measured from their boxes.
        for (const c of [root, ...all]) {
          const kids = rowStarters(flowChildren(c)).map((k) => ({ k, r: R(k) })).sort((a, b) => a.r.top - b.r.top);
          for (let i = 1; i < kids.length; i++) {
            const gap = kids[i].r.top - kids[i - 1].r.bottom;
            if (gap > 0.5 && !onGrid(gap))
              add(scope, kids[i].k, {
                rule: "grid-4",
                severity: "warn",
                message: `${round(gap)}px between ${nameOf(kids[i - 1].k)} and ${nameOf(kids[i].k)} is not on the 4px grid`,
                measured: `${round(gap)}px`,
                expected: "multiple of 4px",
                related: reg(kids[i - 1].k),
              });
          }
        }
      }

      // 3. gap-consistency --------------------------------------------------------------------
      if (enabled("gap-consistency")) {
        for (const c of kind === "preview" ? all : [root, ...all]) {
          if (kind === "fixture" && !(c.closest("[data-case]") && c !== c.closest("[data-case]"))) continue;
          if (directText(c)) continue;
          const kids = flowChildren(c).filter((k) => S(k).display !== "inline");
          if (kids.length < 3) continue;
          const sig = (k) => `${k.tagName}|${k.getAttribute("role") || ""}|${(k.dataset && k.dataset.rssb) || ""}`;
          // Longest run of consecutive siblings with the same signature.
          let best = [];
          let cur = [];
          for (const k of kids) {
            if (cur.length && sig(cur[0]) === sig(k)) cur.push(k);
            else cur = [k];
            if (cur.length > best.length) best = cur.slice();
          }
          if (best.length < 3) continue;
          const rs = best.map((k) => ({ k, r: R(k) }));
          // Rows: siblings whose boxes overlap vertically.
          const rows = [];
          for (const x of rs.slice().sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left)) {
            const row = rows.find((rw) => rw.some((y) => vOverlap(y.r, x.r) > Math.min(y.r.height, x.r.height) * 0.5));
            if (row) row.push(x);
            else rows.push([x]);
          }
          const s = S(c);
          const spaced = /space-/.test(s.justifyContent);
          const hGaps = [];
          for (const row of rows) {
            row.sort((a, b) => a.r.left - b.r.left);
            const g = [];
            for (let i = 1; i < row.length; i++) g.push(row[i].r.left - row[i - 1].r.right);
            if (spaced) {
              if (g.length >= 2 && Math.max(...g) - Math.min(...g) > 1) hGaps.push(...g);
            } else hGaps.push(...g);
          }
          const vGaps = [];
          for (let i = 1; i < rows.length; i++) {
            const top = Math.min(...rows[i].map((x) => x.r.top));
            const bottom = Math.max(...rows[i - 1].map((x) => x.r.bottom));
            vGaps.push(top - bottom);
          }
          for (const [axis, g] of [
            ["horizontal", hGaps],
            ["vertical", vGaps],
          ]) {
            if (g.length < 2) continue;
            const spread = Math.max(...g) - Math.min(...g);
            // Deliberate grouping (a code in two groups of three): two gap sizes, the larger one
            // splitting the run into equal groups of two or more.
            const big = Math.max(...g);
            const small = Math.min(...g);
            if (axis === "horizontal" && rows.length === 1 && g.every((v) => Math.abs(v - big) <= 1 || Math.abs(v - small) <= 1)) {
              const sizes = [];
              let n = 1;
              for (const v of g) {
                if (Math.abs(v - big) <= 1) {
                  sizes.push(n);
                  n = 1;
                } else n++;
              }
              sizes.push(n);
              if (sizes.length > 1 && sizes.every((x) => x === sizes[0] && x >= 2)) continue;
            }
            if (spread > 1)
              add(scope, c, {
                rule: "gap-consistency",
                severity: "error",
                message: `${best.length} repeated ${best[0].tagName.toLowerCase()}${best[0].dataset && best[0].dataset.rssb ? `[${best[0].dataset.rssb}]` : ""} siblings in ${nameOf(c)} have uneven ${axis} gaps`,
                measured: g.map((v) => `${round(v)}`).join(" / ") + "px",
                expected: "equal gaps (±1px)",
              });
          }
        }
      }

      // 4. text-clip -----------------------------------------------------------------------------
      if (enabled("text-clip")) {
        const texts = textNodesIn(root);
        const seen = new Set();
        const ellipsis = (e) => {
          for (let a = e; a && a !== root.parentElement; a = a.parentElement) if (S(a).textOverflow === "ellipsis") return true;
          return false;
        };
        for (const n of texts) {
          const el = n.parentElement;
          if (seen.has(el)) continue;
          const lines = lineRects(n);
          if (!lines.length) continue;
          // a) cut off by an ancestor that clips (overflow other than visible)
          let flagged = false;
          for (let a = el; a && a !== document.body; a = a.parentElement) {
            const s = S(a);
            const clipX = s.overflowX !== "visible";
            const clipY = s.overflowY !== "visible";
            if (!clipX && !clipY) {
              if (a === root.parentElement) break;
              continue;
            }
            const ar = R(a);
            const cl = ar.left + px(s.borderLeftWidth);
            const ct = ar.top + px(s.borderTopWidth);
            const cr = cl + a.clientWidth;
            const cb = ct + a.clientHeight;
            const scrolls = /auto|scroll/.test(s.overflowX) || /auto|scroll/.test(s.overflowY);
            // Text inside a scroller can be scrolled to: whether the scroller fits is h-scroll's job.
            if (scrolls) break;
            const lh = px(S(el).lineHeight) || px(S(el).fontSize) * 1.2;
            const band = (l) => [(l.top + l.bottom) / 2 - lh / 2, (l.top + l.bottom) / 2 + lh / 2];
            const out = lines.some((l) => (clipX && (l.right > cr + 1 || l.left < cl - 1)) || (clipY && (band(l)[1] > cb + 1 || band(l)[0] < ct - 1)));
            if (out && !ellipsis(el)) {
              add(scope, el, {
                rule: "text-clip",
                severity: "error",
                message: `text of ${nameOf(el)} is cut off by ${a === el ? "its own" : "an ancestor's"} overflow: ${s.overflowX}/${s.overflowY} (${nameOf(a)}) without an ellipsis`,
                measured: `text box ${round(Math.max(...lines.map((l) => l.right)) - Math.min(...lines.map((l) => l.left)))}×${round(Math.max(...lines.map((l) => l.bottom)) - Math.min(...lines.map((l) => l.top)))} in a clip box ${round(cr - cl)}×${round(cb - ct)}`,
                expected: "text fits its box, or ends with an ellipsis",
              });
              flagged = true;
              break;
            }
            if (a === root.parentElement) break;
          }
          if (flagged) {
            seen.add(el);
            continue;
          }
          // b) overflowing its own block box
          let block = el;
          while (block !== root && S(block).display.startsWith("inline") && S(block).display !== "inline-block" && S(block).display !== "inline-flex") block = block.parentElement;
          const br = R(block);
          const ovR = Math.max(...lines.map((l) => l.right)) - br.right;
          const ovL = br.left - Math.min(...lines.map((l) => l.left));
          // Vertically, a line takes its line-height (a 32/38 heading's glyph box is taller than 38).
          const lh = px(S(el).lineHeight) || px(S(el).fontSize) * 1.2;
          const ovB = Math.max(...lines.map((l) => (l.top + l.bottom) / 2 + lh / 2)) - br.bottom;
          const ovMax = Math.max(ovR, ovL, ovB);
          if (ovMax > 1 && !ellipsis(el)) {
            add(scope, block, {
              rule: "text-clip",
              severity: "error",
              message: `text of ${nameOf(el)} overflows ${block === el ? "its" : "its block's"} box by ${round(ovMax)}px (${ovR === ovMax ? "right" : ovL === ovMax ? "left" : "bottom"})`,
              measured: `${round(ovMax)}px outside`,
              expected: "inside its box",
            });
            seen.add(el);
          }
        }
        // c) scrollWidth > clientWidth on elements that do not scroll
        for (const el of all) {
          const s = S(el);
          if (!/hidden|clip/.test(s.overflowX)) continue;
          if (el.scrollWidth > el.clientWidth + 1 && el.textContent.trim() && !ellipsis(el) && !seen.has(el) && el.clientWidth > 1) {
            add(scope, el, {
              rule: "text-clip",
              severity: "error",
              message: `${nameOf(el)} is wider inside than its box (scrollWidth ${el.scrollWidth} > clientWidth ${el.clientWidth}) and does not scroll`,
              measured: `scrollWidth ${el.scrollWidth}, clientWidth ${el.clientWidth}`,
              expected: "scrollWidth ≤ clientWidth",
            });
            seen.add(el);
          }
        }
        // d) text overlapping other text (glyph bands, not line boxes)
        const bands = [];
        for (const n of texts) {
          const fs = px(S(n.parentElement).fontSize);
          for (const l of lineRects(n)) {
            const mid = (l.top + l.bottom) / 2;
            bands.push({ n, el: n.parentElement, left: l.left, right: l.right, top: mid - fs * 0.4, bottom: mid + fs * 0.4 });
          }
        }
        const pairSeen = new Set();
        for (let i = 0; i < bands.length; i++)
          for (let j = i + 1; j < bands.length; j++) {
            const a = bands[i];
            const b = bands[j];
            if (a.n === b.n) continue;
            const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (w > 1 && h > 1) {
              const key = `${reg(a.el)}-${reg(b.el)}`;
              if (pairSeen.has(key)) continue;
              pairSeen.add(key);
              add(scope, a.el, {
                rule: "text-clip",
                severity: "error",
                message: `text of ${nameOf(a.el)} overlaps text of ${nameOf(b.el)}`,
                measured: `${round(w)}×${round(h)}px overlap`,
                expected: "no overlap",
                related: reg(b.el),
              });
            }
          }
        // e) a single word alone on a line in a control label
        const controls = all.filter((e) => e.matches('button, [role="button"], [role="tab"], [role="menuitem"], [role="option"], a[data-rssb="button"], [data-rssb="badge"], [data-rssb="button"]'));
        for (const ctl of controls) {
          // Per block of text inside the control (a name over a role, initials in an avatar).
          const blocks = new Map();
          const walk = document.createTreeWalker(ctl, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            if (!visible(n.parentElement)) continue;
            let b = n.parentElement;
            while (b !== ctl && S(b).display === "inline") b = b.parentElement;
            if (!blocks.has(b)) blocks.set(b, []);
            blocks.get(b).push(n);
          }
          for (const [, nodes] of blocks) {
          const words = [];
          for (const n of nodes) {
            const re = /\S+/g;
            let m;
            while ((m = re.exec(n.textContent))) {
              const rg = document.createRange();
              rg.setStart(n, m.index);
              rg.setEnd(n, m.index + m[0].length);
              const rr = rg.getClientRects()[0];
              if (rr) words.push({ w: m[0], top: Math.round(rr.top) });
            }
          }
          if (words.length < 2) continue;
          const lines = new Map();
          for (const w of words) {
            const k = [...lines.keys()].find((t) => Math.abs(t - w.top) <= 3) ?? w.top;
            lines.set(k, [...(lines.get(k) || []), w.w]);
          }
          if (lines.size < 2) continue;
          const lone = [...lines.values()].filter((l) => l.length === 1);
          add(scope, ctl, {
            rule: "text-clip",
            severity: lone.length ? "error" : "warn",
            message: lone.length ? `control label of ${nameOf(ctl)} wraps with "${lone[0][0]}" alone on a line` : `control label of ${nameOf(ctl)} wraps onto ${lines.size} lines`,
            measured: `${lines.size} lines: ${[...lines.values()].map((l) => l.join(" ")).join(" | ")}`,
            expected: "one line, or no single word alone on a line",
          });
          }
        }
      }

      // 5. overlap ---------------------------------------------------------------------------------
      if (enabled("overlap")) {
        const inter = all.filter((e) => isInteractive(e) && hasSize(R(e)));
        const positionedBetween = (a, b) => {
          // Absolute / fixed placement between either element and their common ancestor: an
          // intended overlay (a clear button inside a field, a badge pinned to an avatar).
          let common = a.parentElement;
          while (common && !common.contains(b)) common = common.parentElement;
          return outOfFlow(a, common) || outOfFlow(b, common);
        };
        const inter2 = (a, b) => {
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          return w > 1 && h > 1 ? { w, h } : null;
        };
        for (let i = 0; i < inter.length; i++)
          for (let j = i + 1; j < inter.length; j++) {
            const a = inter[i];
            const b = inter[j];
            if (a.contains(b) || b.contains(a)) continue;
            // Two inline links in running text: a wrapped link's bounding box spans both lines, so the
            // boxes overlap although the words never touch.
            if (S(a).display === "inline" && S(b).display === "inline") continue;
            const o = inter2(R(a), R(b));
            if (!o || positionedBetween(a, b)) continue;
            add(scope, a, {
              rule: "overlap",
              severity: "error",
              message: `${nameOf(a)} overlaps ${nameOf(b)}`,
              measured: `${round(o.w)}×${round(o.h)}px`,
              expected: "no overlap between interactive elements",
              related: reg(b),
            });
          }
        const texts = textNodesIn(root);
        const done = new Set();
        for (const n of texts) {
          const el = n.parentElement;
          for (const i of inter) {
            if (i.contains(el) || el.contains(i)) continue;
            if (i.labels && [...i.labels].some((l) => l.contains(el))) continue;
            const key = `${reg(el)}-${reg(i)}`;
            if (done.has(key)) continue;
            const fs = px(S(el).fontSize);
            const ir = R(i);
            const o = lineRects(n)
              .map((l) => {
                const mid = (l.top + l.bottom) / 2;
                return inter2({ left: l.left, right: l.right, top: mid - fs * 0.4, bottom: mid + fs * 0.4 }, ir);
              })
              .find(Boolean);
            if (!o || positionedBetween(el, i)) continue;
            done.add(key);
            add(scope, el, {
              rule: "overlap",
              severity: "error",
              message: `text of ${nameOf(el)} overlaps ${nameOf(i)}`,
              measured: `${round(o.w)}×${round(o.h)}px`,
              expected: "no overlap",
              related: reg(i),
            });
          }
        }
      }

      // 7. target-size ------------------------------------------------------------------------------
      const small = [];
      const sized = [];
      if (enabled("target-size")) {
        const cands = elementsIn(root).filter((e) => isInteractive(e) && !e.disabled && e.getAttribute("aria-disabled") !== "true");
        const checked = new Set();
        for (const el of cands) {
          let target = el;
          if (bareField(el) && visible(el)) {
            // A bare field fills its field box, and a press anywhere on the box focuses it.
            for (let a = el.parentElement, i = 0; a && i < 3; a = a.parentElement, i++)
              if (hasBox(a)) {
                target = a;
                break;
              }
          }
          if (!visible(el) || !hasSize(R(el))) {
            // A visually hidden native input: its label (or the visible proxy around it) is the target.
            const lab = (el.labels && el.labels[0]) || el.closest("label");
            if (!lab || !visible(lab)) continue;
            target = lab;
          }
          if (checked.has(target)) continue;
          checked.add(target);
          // Inline text link inside a sentence: exempt (WCAG 2.5.8 inline exception).
          if (el.tagName === "A" && S(el).display === "inline") {
            const block = el.parentElement;
            const other = [...block.childNodes].some((c) => c !== el && c.textContent.trim() && !(c.nodeType === 1 && c.contains(el)));
            if (other) continue;
          }
          // The target: the element, its labels (a click on a label works the control) and any
          // transparent ::before / ::after laid over them (Button link sm: 24 tall; a selectable
          // card's label stretched over the card).
          let w = 0;
          let h = 0;
          const parts = [target, ...(el.labels ? [...el.labels] : [])].filter((x, i, a) => a.indexOf(x) === i && visible(x));
          for (const t of parts) {
            const r = R(t);
            w = Math.max(w, r.width);
            h = Math.max(h, r.height);
            for (const ps of ["::before", "::after"]) {
              const pr = pseudoRect(t, ps);
              if (pr) {
                w = Math.max(w, pr.width);
                h = Math.max(h, pr.height);
              }
            }
          }
          if (w < 24 - 0.5 || h < 24 - 0.5) small.push({ el, target, w, h });
          else sized.push(target);
          if (w < 24 - 0.5 || h < 24 - 0.5) continue;
          else if (opts.viewport === 390 && h < 40 - 0.5)
            add(scope, target, {
              rule: "target-size",
              severity: "warn",
              message: `target of ${nameOf(el)} is ${round(h)}px tall on a phone`,
              measured: `${round(w)}×${round(h)}px`,
              expected: "at least 40px tall at 390",
            });
        }
      }

      // Undersized targets: WCAG 2.5.8's spacing exception. A 24px circle centred on each must not
      // meet another target or another undersized target's circle. Passing only by spacing is a
      // warning (it still reads as small); failing it is an error.
      if (enabled("target-size") && small.length) {
        const centre = (r) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 });
        const distToRect = (c, r) => Math.hypot(Math.max(r.left - c.x, 0, c.x - r.right), Math.max(r.top - c.y, 0, c.y - r.bottom));
        for (const t of small) {
          const c = centre(R(t.target));
          const near =
            small.some((o) => o !== t && Math.hypot(centre(R(o.target)).x - c.x, centre(R(o.target)).y - c.y) < 24 - 0.5) ||
            sized.some((o) => o !== t.target && !o.contains(t.target) && !t.target.contains(o) && distToRect(c, R(o)) < 12 - 0.5);
          add(scope, t.target, {
            rule: "target-size",
            severity: near ? "error" : "warn",
            message: near ? `target of ${nameOf(t.el)} is ${round(t.w)}×${round(t.h)}px and too close to another target` : `target of ${nameOf(t.el)} is ${round(t.w)}×${round(t.h)}px (passes WCAG 2.5.8 by spacing only)`,
            measured: `${round(t.w)}×${round(t.h)}px`,
            expected: "at least 24×24px, or a 24px circle on it clear of other targets (WCAG 2.5.8)",
          });
        }
      }

      // 8. h-scroll (frames; the page itself is checked once below) -----------------------------
      if (enabled("h-scroll") && kind !== "article") {
        const frame = root;
        const fr = R(frame);
        const overflow = frame.scrollWidth - frame.clientWidth;
        // The widest thing that reaches past the frame, outside any sideways scroller.
        let worst = null;
        for (const el of all) {
          if (outOfFlow(el, frame)) continue;
          let scroller = false;
          for (let a = el.parentElement; a && a !== frame; a = a.parentElement) if (/auto|scroll|hidden|clip/.test(S(a).overflowX)) scroller = true;
          if (scroller) continue;
          const r = R(el);
          const past = Math.max(r.right - fr.right, fr.left - r.left);
          if (past > 1 && (!worst || past > worst.past)) worst = { el, past };
        }
        if (overflow > 1 || worst)
          add(scope, worst ? worst.el : frame, {
            rule: "h-scroll",
            severity: "error",
            message: `${kind === "preview" ? "preview frame" : kind === "fixture" ? "fixtures page" : "article"} content is wider than the frame${worst ? `: ${nameOf(worst.el)} reaches ${round(worst.past)}px past its edge` : ""}`,
            measured: `scrollWidth ${frame.scrollWidth}, clientWidth ${frame.clientWidth}${worst ? `, ${round(worst.past)}px past` : ""}`,
            expected: "no horizontal overflow",
          });
      }

      // 9. token-only -------------------------------------------------------------------------------
      if (enabled("token-only") && layoutRules) {
        for (const el of all) {
          const s = S(el);
          const off = [];
          const textual = directText(el) || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
          if (textual) {
            const k = `${px(s.fontSize)}/${px(s.lineHeight)}/${px(s.fontWeight)}`;
            if (s.lineHeight === "normal" || !tk.type.has(k)) off.push(`type ${s.fontSize}/${s.lineHeight}/${s.fontWeight}`);
          }
          if (textual || el.tagName === "svg") {
            const c = parseColour(s.color);
            if (c && c[3] > 0 && !tk.colours.has(normColour(s.color))) off.push(`color ${hex(c)}${c[3] < 1 ? ` α${round(c[3], 2)}` : ""}`);
          }
          const bg = parseColour(s.backgroundColor);
          if (bg && bg[3] > 0 && !tk.colours.has(normColour(s.backgroundColor))) off.push(`background-color ${hex(bg)}${bg[3] < 1 ? ` α${round(bg[3], 2)}` : ""}`);
          for (const side of ["Top", "Right", "Bottom", "Left"]) {
            const bc = parseColour(s[`border${side}Color`]);
            if (px(s[`border${side}Width`]) > 0 && !/none|hidden/.test(s[`border${side}Style`]) && bc && bc[3] > 0 && !tk.colours.has(normColour(s[`border${side}Color`]))) {
              off.push(`border-${side.toLowerCase()}-color ${hex(bc)}`);
              break;
            }
          }
          for (const corner of ["TopLeft", "TopRight", "BottomRight", "BottomLeft"]) {
            const v = s[`border${corner}Radius`];
            if (!v || v === "0px") continue;
            if (/%/.test(v) || !tk.radius.has(px(v))) {
              off.push(`border-radius ${v}`);
              break;
            }
          }
          if (s.boxShadow && s.boxShadow !== "none") {
            const layers = shadowLayers(s.boxShadow);
            if (layers.length && !tk.shadows.has(layers.join(", ")) && !layers.every((l) => tk.shadowLayerSet.has(l))) off.push(`box-shadow ${s.boxShadow}`);
          }
          if (/flex|grid/.test(s.display))
            for (const g of ["rowGap", "columnGap"]) {
              const v = px(s[g]);
              if (s[g] !== "normal" && v > 0 && !tk.spacing.has(v)) off.push(`${g === "rowGap" ? "row-gap" : "column-gap"} ${round(v)}px`);
            }
          const ua = [];
          for (const side of ["Top", "Right", "Bottom", "Left"]) {
            const v = px(s[`padding${side}`]);
            const b = px(s[`border${side}Width`]) + boxEdge(el, side);
            // Padding inside a 1px edge counts with the edge (p-[calc(token-border)] keeps the outer size).
            if (v > 0 && !tk.spacing.has(v) && !tk.spacing.has(round(v + b, 2))) (uaCellPadding(el, side) ? ua : off).push(`padding-${side.toLowerCase()} ${round(v)}px${b ? ` (+${b}px border)` : ""}`);
          }
          const chrome = isChrome(el);
          if (off.length)
            add(scope, el, {
              rule: "token-only",
              severity: chrome ? "warn" : "error",
              message: `${chrome ? "docs chrome: " : ""}${nameOf(el)} uses values that are not RSSB tokens: ${[...off, ...ua].join("; ")}`,
              measured: [...off, ...ua].join("; "),
              expected: "a resolved --rssb-* token value (type style, colour, space, radius, shadow)",
            });
          else if (ua.length)
            add(scope, el, {
              rule: "token-only",
              severity: "warn",
              message: `${nameOf(el)}: the browser's default 1px cell padding is not reset`,
              measured: ua.join("; "),
              expected: "padding 0 or a space token",
            });
        }
      }

      // 10. contrast-rendered -------------------------------------------------------------------
      if (enabled("contrast-rendered")) {
        const done = new Set();
        const disabledOf = (el) => {
          // Disabled, or busy (an OTP code while it is verifying: documented 3:1, D-O4).
          if (el.closest(':disabled, [aria-disabled="true"], [data-disabled], [data-state="disabled"], [data-verifying], [aria-busy="true"]')) return true;
          const lab = el.closest("label");
          if (lab && lab.control && lab.control.disabled) return true;
          const field = el.closest('[data-rssb="field"], [data-rssb="fieldset"], [data-rssb="card-selectable"]');
          if (field && field.querySelector("input:disabled, textarea:disabled, select:disabled, button:disabled") && !field.querySelector("input:not(:disabled), textarea:not(:disabled), select:not(:disabled)")) return true;
          return false;
        };
        const measure = (el, label, pseudo) => {
          const s = pseudo ? getComputedStyle(el, pseudo) : S(el);
          // Transparent text is hidden on purpose (a code input's single field under its drawn cells).
          const own = parseColour(s.color);
          const fill = parseColour(s.webkitTextFillColor);
          if ((own && own[3] < 0.02) || (fill && fill[3] < 0.02)) return;
          const { fg, bg, unresolved } = rendered(el, "color", pseudo);
          if (unresolved) return;
          const ratio = contrast(fg, bg);
          const size = px(s.fontSize);
          const large = size >= 24 || (size >= 18.66 && px(s.fontWeight) >= 700);
          const disabled = disabledOf(el);
          const need = disabled ? 3 : large ? 3 : 4.5;
          if (ratio + 0.005 < need)
            add(scope, el, {
              rule: "contrast-rendered",
              severity: "error",
              message: `${label} ${nameOf(el)}: ${round(ratio, 2)}:1 (${hex(fg)} on ${hex(bg)})${disabled ? ", disabled (documented 3:1)" : large ? ", large text" : ""}`,
              measured: `${round(ratio, 2)}:1`,
              expected: `≥ ${need}:1`,
            });
        };
        for (const n of textNodesIn(root)) {
          const el = n.parentElement;
          if (done.has(el)) continue;
          done.add(el);
          measure(el, "text of");
        }
        for (const el of all) {
          if (!/^(INPUT|TEXTAREA)$/.test(el.tagName) || /checkbox|radio|range|color|file|hidden/.test(el.type)) continue;
          if (el.value) measure(el, "value of");
          else if (el.placeholder) measure(el, "placeholder of", "::placeholder");
        }
      }
    }

    // 8b. the page itself scrolling sideways
    if (enabled("h-scroll")) {
      const de = document.scrollingElement || document.documentElement;
      if (de.scrollWidth > de.clientWidth + 1) {
        // Find the cause by elimination: the deepest element whose removal ends the overflow
        // (it may be a positioned descendant or a pseudo-element escaping a scroller).
        let worst = null;
        let cur = document.body;
        for (let depth = 0; depth < 40; depth++) {
          let next = null;
          const kids = [...cur.children].sort((a, b) => R(b).right - R(a).right);
          for (const c of kids) {
            if (c.id === "__qa-crop" || /^(SCRIPT|STYLE)$/.test(c.tagName)) continue;
            const prev = c.style.getPropertyValue("display");
            const prio = c.style.getPropertyPriority("display");
            c.style.setProperty("display", "none", "important");
            const fits = de.scrollWidth <= de.clientWidth + 1;
            if (prev) c.style.setProperty("display", prev, prio);
            else c.style.removeProperty("display");
            if (fits) {
              next = c;
              break;
            }
          }
          if (!next) break;
          cur = next;
        }
        if (cur !== document.body) worst = { el: cur, r: R(cur) };
        findings.push({
          rule: "h-scroll",
          severity: "error",
          example: null,
          selector: worst ? selector(worst.el) : "html",
          el: worst ? reg(worst.el) : null,
          rect: worst ? docRect(worst.r) : null,
          message: `the page scrolls sideways: ${de.scrollWidth}px wide in a ${de.clientWidth}px viewport${worst ? ` (${nameOf(worst.el)} reaches ${round(worst.r.right)}px)` : ""}`,
          measured: `scrollWidth ${de.scrollWidth}`,
          expected: `≤ ${de.clientWidth}`,
        });
      }
    }
    return group(findings);
  }

  /**
   * One finding per kind of mistake per example: the same rule, severity and measurement on the
   * same kind of element (tag, data-rssb, role) in one example is reported once, with a count.
   */
  function group(findings) {
    const out = new Map();
    for (const f of findings) {
      const k = [f.rule, f.severity, f.example, f.sig, f.measured].join("|");
      const g = out.get(k);
      if (g) g.count++;
      else out.set(k, { ...f, count: 1 });
    }
    return [...out.values()].map(({ sig, count, ...f }) => (count > 1 ? { ...f, message: `${f.message} (and ${count - 1} more like it in this example)`, count } : f));
  }

  // ---------------------------------------------------------------------------------------------
  // 6. focus-ring (driven from Node with real Tab presses)
  // ---------------------------------------------------------------------------------------------
  let focusState = null;
  const PSEUDOS = [null, "::before", "::after"];
  const ringOf = (el, ps) => {
    const s = ps ? getComputedStyle(el, ps) : S(el);
    const oc = parseColour(s.outlineColor);
    // outline-none in Tailwind is a 2px transparent outline: not a ring.
    const outline = s.outlineStyle !== "none" && px(s.outlineWidth) > 0 && oc && oc[3] > 0.02;
    const shadow = shadowLayers(s.boxShadow);
    return { s, outline, shadow, key: `${s.outlineStyle}|${s.outlineWidth}|${s.outlineColor}|${s.outlineOffset}|${s.boxShadow}` };
  };
  const snapAll = (pool) => {
    const m = new Map();
    for (const e of pool) for (const ps of PSEUDOS) m.set(`${reg(e)}${ps || ""}`, ringOf(e, ps).key);
    return m;
  };
  /** Begin a Tab walk over scope `index`: focus the element just before it. */
  function focusStart(index) {
    const sc = scopes()[index];
    if (!sc) return false;
    const pool = [sc.root, ...elementsIn(sc.root)];
    focusState = { scope: sc, index, pool, snap: snapAll(pool), seen: new Set() };
    if (sc.kind === "preview") {
      const block = sc.root.closest("[data-preview-block]");
      const before = block && (block.querySelector("button:not([role=tab])") || block.querySelector("[role=tab][aria-selected=true]"));
      if (before) {
        before.focus({ preventScroll: true });
        return true;
      }
    }
    const main = document.querySelector("main");
    if (main) {
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }
    return true;
  }
  /**
   * After one Tab press: measure the focused element's ring. Returns { done } when focus left
   * the scope or came back round, else { ok } or { finding }.
   *
   * The ring is found by difference: every element in the scope (and its ::before / ::after) is
   * compared with the moment before the Tab; what now draws an outline or a box-shadow that it
   * did not draw before is the ring (on the control, a proxy box, or a card round a link).
   */
  function focusStep() {
    const st = focusState;
    const el = document.activeElement;
    if (!st || !el || !st.scope.root.contains(el) || el === st.scope.root) return { done: true };
    if (st.seen.has(el)) return { done: true };
    st.seen.add(el);
    const now = snapAll(st.pool);
    const changed = [];
    for (const e of st.pool)
      for (const ps of PSEUDOS) {
        const k = `${reg(e)}${ps || ""}`;
        if (now.get(k) === st.snap.get(k)) continue;
        const r = ringOf(e, ps);
        if (r.outline || r.shadow.length) changed.push({ e, ps, r });
      }
    st.snap = now;
    // A ring already drawn at rest (a static focus example) on the element itself counts too.
    // Rings already drawn at rest (a static focus example) count too: on the element, round it
    // (ancestors up to the scope), on a proxy beside it (a field's focus layer) or on its label.
    const near = new Set([el]);
    for (let a = el.parentElement; a && a !== st.scope.root.parentElement; a = a.parentElement) near.add(a);
    if (el.parentElement) el.parentElement.querySelectorAll("*").forEach((x) => near.add(x));
    if (el.labels) [...el.labels].forEach((x) => near.add(x));
    for (const e of near)
      for (const ps of PSEUDOS) {
        if (e !== el && isInteractive(e) && !e.contains(el)) continue; // another control's ring is not this one's
        if (changed.some((c) => c.e === e && c.ps === ps)) continue;
        const r = ringOf(e, ps);
        if (r.outline || r.shadow.some((l) => /^0 0 0 /.test(l))) changed.push({ e, ps, r, rest: true });
      }
    // Only rings: an outline, or a 0-offset 0-blur spread (a drop shadow is not a ring).
    for (let i = changed.length - 1; i >= 0; i--) if (!changed[i].r.outline && !changed[i].r.shadow.some((l) => /^0 0 0 [\d.]+ /.test(l))) changed.splice(i, 1);
    const scope = st.scope;
    const base = { example: exampleOf(el, scope), selector: selector(el), el: reg(el), rect: docRect(R(el)), rule: "focus-ring" };
    if (!el.matches(":focus-visible")) return { ok: true, note: "not focus-visible" };
    if (!changed.length)
      return { finding: { ...base, severity: "error", message: `${nameOf(el)} shows no focus ring when tabbed to`, measured: "no outline or box-shadow appears", expected: "a ring ≥ 2px, ≥ 3:1 against the background behind it" } };
    const problems = [];
    for (const { e, ps, r } of changed) {
      const s = r.s;
      const box = ps ? pseudoRect(e, ps) || R(e) : R(e);
      let width = 0;
      let extent = 0;
      let bestRatio = 0;
      let colour = null;
      let ringCol = null;
      if (r.outline) {
        width = px(s.outlineWidth);
        extent = width + Math.max(0, px(s.outlineOffset));
        ringCol = parseColour(s.outlineColor);
      }
      const ringRect = (ext) => ({ left: box.left - ext, right: box.right + ext, top: box.top - ext, bottom: box.bottom + ext });
      // What is behind the ring: the first ancestor whose box holds the whole ring.
      const backOf = (rect) => {
        let a = e.parentElement;
        while (a && a !== document.body) {
          const ar = R(a);
          if (ar.left <= rect.left + 0.5 && ar.right >= rect.right - 0.5 && ar.top <= rect.top + 0.5 && ar.bottom >= rect.bottom - 0.5) break;
          a = a.parentElement;
        }
        return rendered(a || document.body).bg;
      };
      let back;
      if (r.outline) {
        back = backOf(ringRect(extent));
        colour = over(ringCol, back);
        bestRatio = contrast(colour, back);
      } else {
        // Box-shadow rings: bands of 0-offset, 0-blur spreads (a 2px gap, then the colour ...).
        const layers = [];
        for (const l of r.shadow) {
          const m = l.match(/^(inset )?(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (\d+),(\d+),(\d+),([\d.]+)$/);
          if (!m || m[1]) continue;
          const [x, y, blur, spread] = [m[2], m[3], m[4], m[5]].map(Number);
          if (x || y || blur) continue;
          layers.push({ spread, col: [Number(m[6]), Number(m[7]), Number(m[8]), Number(m[9])] });
        }
        layers.sort((a, b) => a.spread - b.spread);
        extent = layers.length ? layers[layers.length - 1].spread : 0;
        back = backOf(ringRect(extent));
        let prev = 0;
        for (const l of layers) {
          const band = l.spread - prev;
          prev = l.spread;
          if (band < 2 - 0.01) continue;
          const c = over(l.col, back);
          const ratio = contrast(c, back);
          if (ratio > bestRatio) {
            bestRatio = ratio;
            colour = c;
            width = band;
          }
        }
      }
      // Clipped by an overflow ancestor?
      const ring = ringRect(extent);
      let clippedBy = null;
      for (let a = ps ? e : e.parentElement; a && a !== document.body; a = a.parentElement) {
        if (a === e && !ps) continue;
        const as = S(a);
        if (as.overflowX === "visible" && as.overflowY === "visible") continue;
        const ar = R(a);
        const cl = ar.left + px(as.borderLeftWidth);
        const ct = ar.top + px(as.borderTopWidth);
        const cr = cl + a.clientWidth;
        const cb = ct + a.clientHeight;
        if ((as.overflowX !== "visible" && (ring.left < cl - 0.5 || ring.right > cr + 0.5)) || (as.overflowY !== "visible" && (ring.top < ct - 0.5 || ring.bottom > cb + 0.5))) {
          clippedBy = a;
          break;
        }
      }
      const issues = [];
      if (width < 2 - 0.01) issues.push(`ring ${round(width)}px wide`);
      if (bestRatio < 3) issues.push(`ring contrast ${round(bestRatio, 2)}:1${colour ? ` (${hex(colour)} on ${hex(back)})` : ""}`);
      if (clippedBy) issues.push(`ring cut off by overflow on ${nameOf(clippedBy)}`);
      if (!issues.length) return { ok: true };
      problems.push({ e, ps, issues });
    }
    const p = problems[0];
    return {
      finding: {
        ...base,
        el: reg(p.e),
        rect: docRect(R(p.e)),
        selector: selector(p.e) + (p.ps || ""),
        severity: "error",
        message: `focus ring of ${nameOf(el)}: ${p.issues.join("; ")}`,
        measured: p.issues.join("; "),
        expected: "ring ≥ 2px, ≥ 3:1 against the background behind it, not clipped",
      },
    };
  }
  // ---------------------------------------------------------------------------------------------
  // Crops: an overlay box around an element, 24px of context, the element outlined in red
  // ---------------------------------------------------------------------------------------------
  function cropBox(index, rect, pad = 24, maxH = 640) {
    document.getElementById("__qa-crop")?.remove();
    const el = index === null || index === undefined ? null : els[index];
    let r = rect;
    if (el && el.isConnected) {
      const b = R(el);
      if (hasSize(b)) r = docRect(b);
    }
    if (!r) return null;
    const vw = document.documentElement.clientWidth;
    const x = Math.max(0, r.x - pad);
    const y = Math.max(0, r.y - pad);
    const w = Math.min(vw - x, r.w + pad * 2);
    const h = Math.min(maxH, r.h + pad * 2);
    const o = document.createElement("div");
    o.id = "__qa-crop";
    o.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${Math.max(8, w)}px;height:${Math.max(8, h)}px;pointer-events:none;z-index:2147483647;`;
    const box = document.createElement("div");
    box.style.cssText = `position:absolute;left:${r.x - x - 2}px;top:${r.y - y - 2}px;width:${r.w + 4}px;height:${r.h + 4}px;box-sizing:border-box;border:2px solid #ff0000;`;
    o.appendChild(box);
    document.body.appendChild(o);
    o.scrollIntoView({ block: "center", inline: "nearest" });
    return true;
  }
  const cropClear = () => document.getElementById("__qa-crop")?.remove();

  window.__qa = { run, focusStart, focusStep, cropBox, cropClear, scopes: () => scopes().map((s) => ({ kind: s.kind, example: s.example })), els, selector };
})();
