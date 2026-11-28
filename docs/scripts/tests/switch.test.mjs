// Switch checks, run by npm run test:components (or: npm run test:components -- --only switch).
// Fixtures: /components/switch/fixtures, one [data-case] per size x state, plus long labels,
// controlled, form and saving cases. Covers role and name, keyboard (Space and Enter, APG),
// pointer on the switch, the label and the description, disabled and loading, sizes and thumb
// travel, the tick only when on, rendered colours against the source's colour table in both
// themes, focus ring, reduced motion, wrapping at 390, form data, console errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/switch/fixtures";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/switch.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("switch");
check(table.off && table.on && table.mark && table.onEdge, "the colour table has off, on, onEdge and mark entries");
check(table.onEdge?.border === "border-selection-on" && table.onEdge?.borderDisabled === "border-selection-on-disabled", "the on track's edge is the shared selection edge: border-selection-on, border-selection-on-disabled when disabled (as Checkbox and Radio)", [JSON.stringify(table.onEdge)]);

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const sw = (page, kase) => page.locator(`[data-case="${kase}"] [role="switch"]`);
const isOn = async (page, kase) => (await sw(page, kase).getAttribute("aria-checked")) === "true";
const box = (loc) => loc.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
});
/** A token's computed colour in the page (rgb string), through a probe element. */
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const p = document.createElement("span");
    p.style.color = `var(--rssb-${t})`;
    document.body.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  }, token);
/** Computed colours of one switch's parts. */
const partColours = (page, kase) =>
  page.locator(`[data-case="${kase}"]`).evaluate((root) => {
    const cs = (sel, prop) => {
      const el = root.querySelector(sel);
      return el ? getComputedStyle(el)[prop] : null;
    };
    return {
      track: cs('[data-part="track"]', "backgroundColor"),
      edge: cs('[data-part="track"]', "borderTopColor"),
      thumb: cs('[data-part="thumb"]', "backgroundColor"),
      mark: cs('[data-part="mark"] path', "stroke"),
      label: cs('[data-part="label"]', "color"),
      description: cs('[data-part="description"]', "color"),
    };
  });

section("ROLE, NAME AND STATE");
{
  const { ctx, page } = await open(browser, FIX);
  const n = await page.locator('[data-rssb="switch"]').count();
  check(n >= 16, `the fixtures page renders ${n} switches`);
  const roles = await page.locator('[data-rssb="switch"] button').evaluateAll((els) => els.every((b) => b.getAttribute("role") === "switch" && b.getAttribute("type") === "button" && ["true", "false"].includes(b.getAttribute("aria-checked"))));
  check(roles, 'every switch is a <button type="button" role="switch"> with aria-checked "true" or "false"');
  for (const size of ["sm", "md"]) {
    check(!(await isOn(page, `${size}-off`)) && (await isOn(page, `${size}-on`)), `${size}: off fixture has aria-checked="false", on fixture "true"`);
  }
  const name = await page.getByRole("switch", { name: "SMS reminders (md, off)" }).count();
  check(name === 1, "the switch is named by its visible label (aria-labelledby), and only by it");
  const desc = await sw(page, "md-off").evaluate((b) => (b.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" "));
  check(desc === "We text you 3 days before each contribution is due", "aria-describedby points at the description", [desc]);
  const labelFor = await page.locator('[data-case="md-off"] label').evaluate((l) => l.htmlFor === l.querySelector('[role="switch"]').id);
  check(labelFor, "the row is a <label> for the switch (one target: label, description and switch)");
  await ctx.close();
}

section("KEYBOARD (APG: Space toggles; Enter toggles too, as a button)");
{
  const { ctx, page } = await open(browser, FIX);
  const s = sw(page, "md-off");
  await page.keyboard.press("Tab");
  await s.focus();
  await page.keyboard.press("Space");
  check(await isOn(page, "md-off"), "Space turns the switch on");
  await page.keyboard.press("Space");
  check(!(await isOn(page, "md-off")), "Space turns it off again");
  await page.keyboard.press("Enter");
  check(await isOn(page, "md-off"), "Enter turns it on");
  const inForm = sw(page, "form");
  await inForm.focus();
  await page.keyboard.press("Enter");
  const formData = await page.getByTestId("form-data").textContent();
  check(formData === "" && (await isOn(page, "form")), "Enter on a switch inside a form toggles it and does not submit the form", [`form data: "${formData}"`]);
  // Focus ring: keyboard focus draws the RSSB outline around the track.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const ring = await inForm.evaluate((b) => {
    const c = getComputedStyle(b);
    return { focused: b.matches(":focus-visible"), style: c.outlineStyle, width: c.outlineWidth, offset: c.outlineOffset, colour: c.outlineColor };
  });
  const focusColour = await tokenColour(page, "border-focus");
  check(ring.focused && ring.style === "solid" && ring.width === "2px" && ring.offset === "2px" && ring.colour === focusColour, "keyboard focus shows a 2px border-focus outline 2px from the track", [JSON.stringify(ring)]);
  await ctx.close();
}

section("POINTER (switch, label and description are one target)");
{
  const { ctx, page } = await open(browser, FIX);
  await sw(page, "sm-off").click();
  check(await isOn(page, "sm-off"), "a click on the switch turns it on");
  await page.locator('[data-case="sm-off"] [data-part="label"]').click();
  check(!(await isOn(page, "sm-off")), "a click on the label turns it off");
  await page.locator('[data-case="sm-off"] [data-part="description"]').click();
  check(await isOn(page, "sm-off"), "a click on the description turns it on");
  // Controlled: onCheckedChange gets each change once.
  const c = page.locator('[data-case="controlled"] > div');
  await sw(page, "controlled").click();
  await page.locator('[data-case="controlled"] [data-part="label"]').click();
  await sw(page, "controlled").click();
  check((await c.getAttribute("data-calls")) === "3" && (await c.getAttribute("data-value")) === "true" && (await isOn(page, "controlled")), "controlled: onCheckedChange is called once per change and the switch follows checked");
  // Form participation.
  await page.getByTestId("read-form").click();
  const off = await page.getByTestId("form-data").textContent();
  await sw(page, "form").click();
  await page.getByTestId("read-form").click();
  const on = await page.getByTestId("form-data").textContent();
  check(off === "" && on === "statements=monthly", "with name, an off switch sends nothing and an on switch sends name=value", [`off: "${off}"`, `on: "${on}"`]);
  await ctx.close();
}

section("DISABLED AND LOADING");
{
  const { ctx, page } = await open(browser, FIX);
  for (const kase of ["md-off-disabled", "md-on-disabled", "sm-off-disabled"]) {
    const before = await isOn(page, kase);
    await page.locator(`[data-case="${kase}"] [data-part="label"]`).click({ force: true });
    await sw(page, kase).click({ force: true });
    const dis = await sw(page, kase).evaluate((b) => b.disabled);
    check(dis && (await isOn(page, kase)) === before, `${kase}: disabled, and neither the switch nor the label changes it`);
  }
  const focusable = await sw(page, "md-off-disabled").evaluate((b) => {
    b.focus();
    return document.activeElement === b;
  });
  check(!focusable, "a disabled switch cannot be focused");
  const loading = sw(page, "md-on-loading");
  await loading.click();
  await loading.focus();
  await page.keyboard.press("Space");
  const busy = await loading.evaluate((b) => ({ busy: b.getAttribute("aria-busy"), focused: document.activeElement === b, disabled: b.disabled }));
  check(busy.busy === "true" && busy.focused && !busy.disabled && (await isOn(page, "md-on-loading")), "loading: aria-busy, stays focusable, keeps its position and ignores clicks and Space", [JSON.stringify(busy)]);
  // Saved on change, the save fails: loading while saving, then back to off with a status message.
  const saving = sw(page, "saving");
  await saving.click();
  const during = await saving.getAttribute("aria-busy");
  await saving.click();
  check(during === "true" && (await isOn(page, "saving")), "saving case: the switch moves at once and is busy while it saves (a second click is ignored)");
  await page.waitForTimeout(600);
  const msg = await page.locator('[data-case="saving"] [role="status"]').textContent();
  check(!(await isOn(page, "saving")) && (await saving.getAttribute("aria-busy")) === null && /Could not turn on SMS reminders/.test(msg ?? ""), "saving case: on failure the switch goes back and a status message says so", [msg]);
  await ctx.close();
}

section("SIZES, THUMB AND TICK");
{
  const { ctx, page } = await open(browser, FIX);
  const want = { sm: { w: 32, h: 16, t: 12 }, md: { w: 40, h: 20, t: 16 } };
  for (const size of ["sm", "md"]) {
    for (const st of ["off", "on"]) {
      const kase = `${size}-${st}`;
      const t = await box(sw(page, kase));
      const th = await box(page.locator(`[data-case="${kase}"] [data-part="thumb"]`));
      const row = await box(page.locator(`[data-case="${kase}"] label`));
      const w = want[size];
      check(t.w === w.w && t.h === w.h && th.w === w.t && th.h === w.t, `${kase}: track ${w.w} x ${w.h}, thumb ${w.t}`, [`track ${t.w} x ${t.h}, thumb ${th.w} x ${th.h}`]);
      const inset = st === "off" ? th.x - t.x : t.right - th.right;
      check(Math.abs(inset - 2) < 0.01 && Math.abs(th.y - t.y - 2) < 0.01, `${kase}: thumb ${st === "off" ? "at the start" : "at the end"}, space-2 from the track edge`, [`inset ${inset}, top ${th.y - t.y}`]);
      check(row.h >= 40, `${kase}: the row is at least 40 tall (${row.h})`);
      const marks = await page.locator(`[data-case="${kase}"] [data-part="mark"]`).count();
      const visible = marks ? await page.locator(`[data-case="${kase}"] [data-part="mark"]`).isVisible() : false;
      check(st === "on" ? marks === 1 && visible : marks === 0, `${kase}: tick ${st === "on" ? "shown in the thumb" : "not drawn"}`);
    }
    // Switch aligned with the first line of the label: 2 below the line top (20 in 24, 16 in 20).
    const t = await box(sw(page, `${size}-on`));
    const l = await box(page.locator(`[data-case="${size}-on"] [data-part="label"]`));
    check(Math.abs(t.y - l.y - 2) < 0.51, `${size}: the switch sits on the label's first line (2 below its top)`, [`${t.y - l.y}`]);
  }
  for (const st of ["off-disabled", "on-disabled"]) {
    const marks = await page.locator(`[data-case="md-${st}"] [data-part="mark"]`).count();
    check(st.startsWith("on") ? marks === 1 : marks === 0, `md-${st}: tick ${st.startsWith("on") ? "kept" : "absent"} when disabled, so off and on stay apart`);
  }
  // Label position (AlignUI and Untitled UI): the switch first and the label after it by default;
  // "start" puts the label first and the switch at the end of a full-width row.
  const end = await page.locator('[data-case="md-off"] label').evaluate((l) => l.firstElementChild.getAttribute("role") === "switch");
  const start = await page.locator('[data-case="md-start"] label').evaluate((l) => l.firstElementChild.getAttribute("role") !== "switch" && l.querySelector('[role="switch"]') !== null);
  const sb = await box(sw(page, "md-off"));
  const lb = await box(page.locator('[data-case="md-off"] [data-part="label"]'));
  const ssb = await box(sw(page, "md-start"));
  const slb = await box(page.locator('[data-case="md-start"] [data-part="label"]'));
  check(end && start && sb.right < lb.x && ssb.x > slb.right, 'labelPosition "end" (default): switch first, label after it; "start": label first, switch at the end');
  // Anatomy gaps (Untitled UI, as the RSSB Checkbox and Radio): switch to label 8 (sm) and 12 (md);
  // label to description 0 (sm) and 2 (md).
  for (const [size, gap, under] of [["sm", 8, 0], ["md", 12, 2]]) {
    const t = await box(sw(page, `${size}-off`));
    const l = await box(page.locator(`[data-case="${size}-off"] [data-part="label"]`));
    const d = await box(page.locator(`[data-case="${size}-off"] [data-part="description"]`));
    check(Math.abs(l.x - t.right - gap) < 0.51 && Math.abs(d.y - (l.y + l.h) - under) < 0.51 && Math.abs(d.x - l.x) < 0.51, `${size}: switch ${gap} from the label, description ${under} under the label and aligned with it`, [`gap ${l.x - t.right}, label to description ${d.y - (l.y + l.h)}`]);
  }
  // No state words: the row shows only the label and the description (no "On", "Off" or "(required)").
  const words = await page.locator('[data-case="md-on"] label').evaluate((l) => {
    const visible = [...l.querySelectorAll("[data-part='label'],[data-part='description']")].map((n) => n.textContent).join("");
    return { all: l.textContent.trim(), visible: visible.trim() };
  });
  check(words.all === words.visible && !/\b(On|Off)\b|\(required\)/.test(words.all), "the row prints only its label and description: no On/Off or other state words", [words.all]);
  await ctx.close();
}

section("COLOURS (rendered, against the colour table, light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const tk = {};
  for (const t of new Set(["bg-surface", "bg-subtle", "border-soft", "border-soft-disabled", "border-primary", "icon-default", "text-neutral-disabled", "text-primary", "text-secondary", ...Object.values(table).flatMap((c) => Object.values(c)).filter(Boolean)])) tk[t] = await tokenColour(page, t);
  const expect = {
    "md-off": { track: table.off.bg, edge: table.off.border, thumb: table.off.fg, mark: null, label: table.label.fg, description: table.description.fg },
    "md-on": { track: table.on.bg, edge: table.onEdge.border, thumb: table.on.fg, mark: table.mark.fg, label: table.label.fg },
    "md-off-disabled": { track: table.off.bgDisabled, edge: table.off.borderDisabled, thumb: table.off.fgDisabled, mark: null, label: table.label.fgDisabled, description: table.description.fgDisabled ?? table.description.fg },
    "md-on-disabled": { track: table.on.bgDisabled, edge: table.onEdge.borderDisabled, thumb: table.on.fgDisabled, mark: table.mark.fgDisabled, label: table.label.fgDisabled },
  };
  for (const [kase, e] of Object.entries(expect)) {
    const got = await partColours(page, kase);
    const bad = Object.entries(e).filter(([part, token]) => (token === null ? got[part] !== null : got[part] !== tk[token])).map(([part, token]) => `${part}: ${got[part]} (want ${token} ${tk[token] ?? "none"})`);
    check(!bad.length, `${colorScheme} ${kase}: track, edge, thumb, tick and text use the table's tokens`, bad);
  }
  // The on edge: no rim in light (transparent, the fill reaches the edge and is 3:1 on the page);
  // in dark a 3:1 edge against the page. Same edge on hover and when disabled (faded).
  {
    const e = await page.evaluate(() => {
      const lum = (rgb) => {
        const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
      const pageBg = getComputedStyle(document.querySelector("main")).backgroundColor;
      const t = (k) => getComputedStyle(document.querySelector(`[data-case="${k}"] [data-part="track"]`));
      const on = t("md-on");
      const alpha = (c) => (c.startsWith("rgba") ? Number(c.match(/[\d.]+/g)[3]) : 1);
      return { edge: on.borderTopColor, edgeAlpha: alpha(on.borderTopColor), fillOnPage: ratio(on.backgroundColor, pageBg), edgeOnPage: alpha(on.borderTopColor) ? ratio(on.borderTopColor, pageBg) : 0, disEdgeAlpha: alpha(t("md-on-disabled").borderTopColor) };
    });
    if (colorScheme === "light") check(e.edgeAlpha === 0 && e.disEdgeAlpha === 0 && e.fillOnPage >= 3, `light: the on track has no rim (transparent edge, also disabled) and its fill is ${e.fillOnPage.toFixed(2)}:1 on the page`, [JSON.stringify(e)]);
    else check(e.edgeAlpha === 1 && e.edgeOnPage >= 3 && e.disEdgeAlpha === 1, `dark: the on track has a ${e.edgeOnPage.toFixed(2)}:1 edge against the page (and a faded edge when disabled)`, [JSON.stringify(e)]);
  }
  // Hover anywhere on the row: off edge border-primary; on fill and tick bg-primary-hover.
  await page.locator('[data-case="md-off"] [data-part="description"]').hover();
  await page.waitForTimeout(200);
  const offHover = await partColours(page, "md-off");
  await page.locator('[data-case="md-on"] [data-part="label"]').hover();
  await page.waitForTimeout(200);
  const onHover = await partColours(page, "md-on");
  check(offHover.edge === tk[table.offHover.border] && onHover.track === tk[table.on.bgHover] && onHover.mark === tk[table.mark.fgHover] && onHover.edge === tk[table.onEdge.border], `${colorScheme}: hover on the row draws offHover and the on hover tokens, the on edge unchanged (border-selection-on${colorScheme === "light" ? ", transparent: no rim" : ""})`, [JSON.stringify({ offHover: offHover.edge, onHover: onHover.track, edge: onHover.edge, mark: onHover.mark })]);
  await page.locator('[data-case="md-off-disabled"] [data-part="label"]').hover();
  const disHover = await partColours(page, "md-off-disabled");
  check(disHover.edge === tk[table.off.borderDisabled], `${colorScheme}: a disabled switch does not react to hover`);
  await ctx.close();
}

section("MOTION, WRAPPING AND MOBILE");
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  const t = await page.locator('[data-case="md-on"] [data-part="thumb"]').evaluate((el) => getComputedStyle(el).transitionProperty);
  check(t === "none", `reduced motion: the thumb jumps (transition-property ${t})`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX);
  const t = await page.locator('[data-case="md-on"] [data-part="thumb"]').evaluate((el) => ({ p: getComputedStyle(el).transitionProperty, d: getComputedStyle(el).transitionDuration }));
  check(/transform/.test(t.p) && t.d === "0.15s", `the thumb slides in duration-fast (${t.p} ${t.d})`);
  await ctx.close();
}
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 844, colorScheme });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 0, `390 ${colorScheme}: no sideways scroll (${overflow})`);
  for (const kase of ["long-rw", "long-fr"]) {
    const l = await box(page.locator(`[data-case="${kase}"] [data-part="label"]`));
    const s = await box(sw(page, kase));
    const size = kase === "long-rw" ? { w: 40, line: 24 } : { w: 32, line: 20 };
    check(l.h >= size.line * 2 && s.w === size.w && s.right <= 390 && Math.abs(s.y - l.y - 2) < 0.51, `390 ${colorScheme} ${kase}: the long label wraps (${l.h} tall), the switch keeps its size, stays on screen and on the first line`);
  }
  await ctx.close();
}

section("DOCS PAGE");
{
  const { ctx, page } = await open(browser, "/components/switch");
  const n = await page.locator('[data-rssb="switch"]').count();
  check(n >= 10, `the docs page renders ${n} switches`);
  const demo = page.locator("#settings-list").locator("xpath=..").locator('[data-saves]').first();
  const s = demo.getByRole("switch", { name: "Email statements every month" });
  await s.click();
  check((await s.getAttribute("aria-checked")) === "true" && (await s.getAttribute("aria-busy")) === "true", "settings demo: the switch moves at once and shows loading while it saves");
  await page.waitForTimeout(1400);
  const msg = await demo.locator('[role="status"]').textContent();
  check(/Email statements every month: on\. Saved\./.test(msg ?? ""), "settings demo: the result is announced in the status line", [msg]);
  await ctx.close();
}

section("SWITCHGROUP (settings list)");
{
  const { ctx, page } = await open(browser, FIX);
  const g = await page.locator('[data-case="group"] fieldset').evaluate((f) => {
    const legend = f.querySelector("legend");
    const hint = f.querySelector('[data-part="hint"]');
    const rows = [...f.querySelectorAll('[data-rssb="switch"]')].map((r) => r.getBoundingClientRect());
    const tracks = [...f.querySelectorAll('[role="switch"]')].map((b) => b.getBoundingClientRect());
    const labels = [...f.querySelectorAll('[data-part="label"]')].map((l) => l.getBoundingClientRect());
    return {
      legend: legend.textContent,
      optional: /Optional/.test(legend.textContent),
      described: (f.getAttribute("aria-describedby") ?? "").split(" ").includes(hint?.id ?? "-"),
      gaps: rows.slice(1).map((r, i) => Math.round(r.top - rows[i].bottom)),
      heights: rows.map((r) => Math.round(r.height)),
      tracksFirst: tracks.every((t, i) => t.left < labels[i].left),
      widths: rows.map((r) => Math.round(r.width)),
      rules: [...f.querySelectorAll('[data-rssb="switch"]')].map((r) => getComputedStyle(r).borderTopWidth),
    };
  });
  check(g.legend === "Reminders" && !g.optional && g.described, "SwitchGroup: a fieldset with the legend, no \"(Optional)\", the hint linked with aria-describedby", [JSON.stringify(g)]);
  check(g.gaps.every((x) => x === 0) && g.heights.every((h) => h >= 40) && g.rules.every((w) => w === "0px"), "SwitchGroup: rows stacked with no gap and no rule, each at least 40 tall", [JSON.stringify(g)]);
  check(g.tracksFirst && new Set(g.widths).size > 1, "SwitchGroup (end): switch first, each row as wide as its content", [JSON.stringify(g.widths)]);
  const start = await page.locator('[data-case="group-sm-start"] fieldset').evaluate((f) => {
    const rows = [...f.querySelectorAll('[data-rssb="switch"]')];
    return {
      sizes: rows.map((r) => r.getAttribute("data-size")),
      full: rows.every((r) => Math.round(r.getBoundingClientRect().width) === Math.round(f.querySelector('[data-part="options"]').getBoundingClientRect().width)),
      trackEnd: rows.every((r) => r.querySelector('[role="switch"]').getBoundingClientRect().right === r.getBoundingClientRect().right),
    };
  });
  check(start.sizes.every((x) => x === "sm") && start.full && start.trackEnd, "SwitchGroup size and labelPosition apply to every switch (a switch's own size is overridden): sm, full-width rows, switches at the end", [JSON.stringify(start)]);
  const dis = await page.locator('[data-case="group-disabled"]').evaluate((el) => [...el.querySelectorAll('[role="switch"]')].map((b) => [b.disabled, b.closest("[data-rssb=switch]").hasAttribute("data-disabled")]));
  check(dis.every(([d, look]) => d && look), "SwitchGroup disabled: every switch is disabled and drawn faded", [JSON.stringify(dis)]);
  // Keyboard: Tab goes from switch to switch in the group, Space toggles.
  await page.locator('[data-case="group"] [role="switch"]').first().focus();
  await page.keyboard.press("Tab");
  const second = page.locator('[data-case="group"] [role="switch"]').nth(1);
  const focusedSecond = await second.evaluate((b) => b === document.activeElement);
  await page.keyboard.press("Space");
  check(focusedSecond && (await second.getAttribute("aria-checked")) === "true", "SwitchGroup: Tab moves to the next switch; Space toggles it");
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/components/switch", { width: 390 });
  const fits = await page.locator("#consent").locator("xpath=..").evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
  const consent = page.locator("#consent").locator("xpath=..").getByRole("switch", { name: "Use my information for research" });
  await consent.scrollIntoViewIfNeeded();
  await consent.click();
  const busy = await consent.getAttribute("aria-busy");
  await page.waitForTimeout(1400);
  const msg = await page.locator("#consent").locator("xpath=..").locator('[role="status"]').last().textContent();
  check(fits && busy === "true" && /given this consent/.test(msg ?? ""), "390: the consent demo fits, saves with loading and announces the result", [String(fits), String(busy), String(msg)]);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/switch");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/switch");
await axe(browser, FIX);

await browser.close();
done("Switch");
