// Reference parity: the browser half (Playwright page helpers) for scripts/qa/parity.mjs and its
// self-test. collectInPage runs inside the page and returns parts in the same shape as the
// reference anatomy files ({ box, styles }), so scripts/qa/parity-lib.mjs measures both alike.
import { ringFromChanges } from "./parity-lib.mjs";

/**
 * Runs in the page: resolve the entry's control and parts and return them in the anatomy shape.
 * Selector forms: plain = inside the control; "case:sel" = inside the case root; "@case sel" =
 * inside another case; "doc:sel" = the document; "self" = the control.
 */
export function collectInPage(entry) {
  const PROPS = ["paddingLeft", "paddingTop", "paddingRight", "paddingBottom", "borderTopWidth", "borderLeftWidth", "borderTopLeftRadius", "boxShadow", "fontSize", "lineHeight", "fontWeight", "columnGap", "marginRight", "outlineStyle", "outlineWidth", "outlineOffset"];
  const root = document.querySelector(`[data-case="${entry.case}"]`);
  if (!root) return { error: `no [data-case="${entry.case}"]` };
  const resolve = (sel, base, all) => {
    if (sel === "self") return all ? [base] : base;
    let scope = base;
    let s = sel;
    if (s.startsWith("doc:")) {
      scope = document;
      s = s.slice(4);
    } else if (s.startsWith("case:")) {
      scope = root;
      s = s.slice(5);
    } else if (s.startsWith("@")) {
      const sp = s.indexOf(" ");
      scope = document.querySelector(`[data-case="${s.slice(1, sp)}"]`);
      s = s.slice(sp + 1);
    }
    if (!scope) return all ? [] : null;
    return all ? [...scope.querySelectorAll(s)] : scope.querySelector(s);
  };
  const shape = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const styles = {};
    for (const p of PROPS) styles[p] = cs[p];
    return { box: { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }, styles };
  };
  const control = entry.control.startsWith("doc:") ? document.querySelector(entry.control.slice(4)) : root.querySelector(entry.control);
  if (!control) return { error: `no control ${entry.control} in case ${entry.case}` };
  const parts = { control: shape(control) };
  const missing = [];
  for (const [name, spec] of Object.entries(entry.parts ?? {})) {
    const sel = typeof spec === "string" ? spec : spec.sel;
    const all = typeof spec === "object" && spec.all;
    const found = resolve(sel, control, all);
    if (all) parts[name] = found.filter((el) => el.getBoundingClientRect().height > 0).map(shape);
    else if (found) parts[name] = shape(found);
    else missing.push(`${name} (${sel})`);
  }
  return { parts, missing };
}

/** Focus-visible ring of the control: the styles that change when the focus target gets keyboard focus. */
export async function focusRing(page, entry) {
  const snapshot = () =>
    page.evaluate((entry) => {
      const root = document.querySelector(`[data-case="${entry.case}"]`);
      const control = root.querySelector(entry.control);
      const target = entry.focus === "self" ? control : control.querySelector(entry.focus);
      const els = new Set([control, ...control.querySelectorAll("*"), ...root.querySelectorAll("*")]);
      for (let a = target, i = 0; a && i < 4; a = a.parentElement, i++) els.add(a);
      const out = [];
      let i = 0;
      for (const el of els) {
        for (const pseudo of [null, "::before", "::after"]) {
          const cs = getComputedStyle(el, pseudo);
          out.push({ key: `${i}${pseudo ?? ""}`, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineOffset: cs.outlineOffset, outlineColor: cs.outlineColor, boxShadow: cs.boxShadow });
        }
        i++;
      }
      return out;
    }, entry);
  const before = await snapshot();
  // Keyboard modality first, then move focus: Chromium then matches :focus-visible.
  await page.keyboard.press("Shift");
  const visible = await page.evaluate((entry) => {
    const control = document.querySelector(`[data-case="${entry.case}"]`).querySelector(entry.control);
    const target = entry.focus === "self" ? control : control.querySelector(entry.focus);
    target.focus();
    return target.matches(":focus-visible");
  }, entry);
  await page.waitForTimeout(250);
  const after = await snapshot();
  await page.evaluate(() => document.activeElement?.blur());
  if (!visible) return { ring: null, note: "focus target did not match :focus-visible" };
  const changes = [];
  const OUTLINE = ["outlineStyle", "outlineWidth", "outlineOffset", "outlineColor"];
  for (let i = 0; i < before.length; i++) {
    const a = before[i];
    const b = after[i];
    if (!b) continue;
    for (const prop of [...OUTLINE, "boxShadow"]) if (a[prop] !== b[prop]) changes.push({ prop, from: a[prop], to: b[prop] });
    if (OUTLINE.some((p) => a[p] !== b[p])) changes.push({ prop: "outlineFinal", to: { style: b.outlineStyle, width: b.outlineWidth, offset: b.outlineOffset, color: b.outlineColor } });
  }
  return { ring: ringFromChanges(changes), changes };
}

/** Draw a red box around a region, screenshot it with 24px of context, remove the box. */
export async function crop(page, box, file) {
  const pad = 24;
  await page.evaluate((b) => {
    const d = document.createElement("div");
    d.id = "__qa_parity_box";
    Object.assign(d.style, { position: "absolute", left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px`, outline: "2px solid red", outlineOffset: "1px", pointerEvents: "none", zIndex: 2147483647 });
    document.body.append(d);
    window.scrollTo(0, Math.max(0, b.y - 120));
  }, box);
  const scroll = await page.evaluate(() => ({ x: scrollX, y: scrollY, w: innerWidth, h: innerHeight }));
  const x = Math.max(0, box.x - scroll.x - pad);
  const y = Math.max(0, box.y - scroll.y - pad);
  const w = Math.min(scroll.w - x, box.w + pad * 2);
  const h = Math.min(scroll.h - y, box.h + pad * 2);
  if (w > 0 && h > 0) await page.screenshot({ path: file, clip: { x, y, width: w, height: h } });
  await page.evaluate(() => document.getElementById("__qa_parity_box")?.remove());
}
