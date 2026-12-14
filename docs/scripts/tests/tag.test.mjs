// Tag checks (npm run test:components -- --only tag). Fixtures: /components/tag/fixtures.
// Removable (span + named × button; Enter/Space/Delete/Backspace remove; focus moves on), selectable
// (toggle button, aria-pressed, tick), sizes 28 / 36 and targets, colours per state, disabled,
// TagGroup (group name, list), long labels at 390, attributes, page rail and twin, console, axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/tag/fixtures";
const PAGE = "/components/tag";
section("SOURCE");
await registryUsesPreset("tag");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const tag = (page, kase) => page.locator(`[data-case="${kase}"] [data-rssb="tag"]`).first();
const tokenColour = (page, token, prop = "color") =>
  page.evaluate(([t, p]) => {
    const el = document.createElement("span");
    el.style[p] = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el)[p];
    el.remove();
    return c;
  }, [token, prop]);
const box = (loc) =>
  loc.evaluate((el) => {
    const s = getComputedStyle(el);
    const x = el.querySelector("[data-tag-remove]");
    const xb = getComputedStyle(x ?? el, "::before");
    return {
      tag: el.tagName, h: el.getBoundingClientRect().height, font: s.fontSize, line: s.lineHeight, weight: s.fontWeight, radius: s.borderTopLeftRadius,
      border: s.borderTopWidth, bg: s.backgroundColor, fg: s.color, borderColour: s.borderTopColor, pressed: el.getAttribute("aria-pressed"),
      x: x ? { name: x.getAttribute("aria-label"), w: x.getBoundingClientRect().width, h: x.getBoundingClientRect().height, target: xb.top } : null,
      icon: el.querySelector("svg:not([data-tag-remove] svg)")?.dataset.icon ?? null,
      touch: getComputedStyle(el, "::before").top,
    };
  });

section("SIZES (sm 28, md 36; caption-medium; radius-md; 1px edge)");
{
  const { ctx, page } = await open(browser, FIX);
  for (const [size, h, xw, target] of [["sm", 28, 20, "-4px"], ["md", 36, 24, "-8px"]]) {
    const r = await box(tag(page, `removable-${size}`));
    check(r.h === h && r.font === "14px" && r.line === "20px" && r.weight === "500" && r.radius === "8px" && r.border === "1px", `removable ${size}: ${h} tall, 14/20/500, radius 8, 1px edge`, [JSON.stringify(r)]);
    check(r.x?.w === xw && r.x?.h === xw && r.x.target === target, `${size}: × button ${xw} square, target ${xw - 2 * parseInt(target)}`, [JSON.stringify(r.x)]);
    const o = await box(tag(page, `off-${size}`));
    check(o.h === h && o.tag === "BUTTON", `selectable ${size}: a ${h} tall button`, [JSON.stringify(o)]);
    if (size === "md") check(o.touch === "-3px", "md selectable: target reaches 40 (::before 3 beyond the 34 padding box, so 2 beyond the edge)", [o.touch]);
    if (size === "sm") check(o.touch === "auto" || o.touch === "", "sm selectable at 1440: no wider target (dense lists keep their targets apart)", [o.touch]);
  }
  await ctx.close();
}
{
  // Under 640 every selectable Tag is a 40 target (the touch rule), the look unchanged.
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  for (const size of ["sm", "md"]) {
    const t = await tag(page, `off-${size}`).evaluate((el) => {
      const b = getComputedStyle(el, "::before");
      return { h: el.getBoundingClientRect().height, hit: parseFloat(b.height), top: b.top, position: b.position };
    });
    check(t.position === "absolute" && Math.round(t.hit) === 40 && t.h === (size === "sm" ? 28 : 36), `${size} selectable at 390: ${t.h} tall, its target 40 (::before ${t.top})`, [JSON.stringify(t)]);
  }
  await ctx.close();
}

section("REMOVABLE (span + named × button)");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await box(tag(page, "removable-md"));
  check(r.tag === "SPAN" && r.x?.name === "Remove Gasabo", 'a span with an × button named "Remove Gasabo"', [JSON.stringify(r)]);
  check(r.bg === (await tokenColour(page, "bg-surface", "backgroundColor")) && r.borderColour === (await tokenColour(page, "border-soft")) && r.fg === (await tokenColour(page, "text-primary")), "bg-surface, border-soft, text-primary");
  await page.locator('[data-case="removable-md"] [data-tag-remove]').click();
  check((await page.locator('[data-case="log"]').textContent()).startsWith("removed md"), "click on × calls onRemove");
  for (const key of ["Enter", "Delete", "Backspace", " "]) {
    const before = Number((await page.locator('[data-case="log"]').textContent()).split("#")[1] ?? 0);
    await page.locator('[data-case="removable-sm"] [data-tag-remove]').focus();
    await page.keyboard.press(key);
    const log = await page.locator('[data-case="log"]').textContent();
    check(log === `removed sm #${before + 1}`, `${key === " " ? "Space" : key} on × removes`, [log]);
  }
  const at = await page.locator('[data-case="attrs"] [data-rssb="tag"]').evaluate((el) => ({ id: el.id, title: el.title, ms: getComputedStyle(el).marginInlineStart, name: el.querySelector("button").getAttribute("aria-label") }));
  check(at.id === "tag-attrs" && at.title === "District" && at.ms === "8px" && at.name === "Remove the Gasabo district", "attributes, className and removeLabel", [JSON.stringify(at)]);
  await ctx.close();
}

section("TAGGROUP (named group, list, focus after removal)");
{
  const { ctx, page } = await open(browser, FIX);
  const g = await page.locator('[data-case="remove-list"] [data-rssb="tag-group"]').evaluate((el) => ({ role: el.getAttribute("role"), label: el.getAttribute("aria-label"), lis: el.querySelectorAll("ul > li").length, gap: getComputedStyle(el.querySelector("ul")).columnGap }));
  check(g.role === "group" && g.label === "Chosen districts" && g.lis === 3 && g.gap === "8px", "role=group with its name, one li per tag, gap 8", [JSON.stringify(g)]);
  const xs = page.locator('[data-case="remove-list"] [data-tag-remove]');
  await xs.nth(1).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  let f = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  check(f === "Remove Nyarugenge", "removing the middle tag focuses the next tag's ×", [f]);
  await page.keyboard.press("Delete");
  await page.waitForTimeout(100);
  f = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  check(f === "Remove Gasabo", "removing the last tag focuses the previous one", [f]);
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(100);
  f = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  check(f === "Chosen districts", "removing the only tag focuses the group", [f]);
  await ctx.close();
}

section("SELECTABLE (toggle button, aria-pressed, tick)");
{
  const { ctx, page } = await open(browser, FIX);
  const off = await box(tag(page, "off-md"));
  const on = await box(tag(page, "on-md"));
  check(off.pressed === "false" && on.pressed === "true", "aria-pressed false / true");
  check(on.icon === "tick-circle" && off.icon === null, "on shows tick-circle; off shows none", [on.icon, off.icon]);
  check(on.bg === (await tokenColour(page, "bg-primary-subtle", "backgroundColor")) && on.borderColour === (await tokenColour(page, "border-selected")), "on: bg-primary-subtle, border-selected", [JSON.stringify(on)]);
  const t = tag(page, "off-md");
  await t.hover();
  await page.waitForTimeout(300);
  check((await t.evaluate((el) => getComputedStyle(el).backgroundColor)) === (await tokenColour(page, "bg-subtle", "backgroundColor")), "hover off: bg-subtle");
  await t.focus();
  check((await t.evaluate((el) => getComputedStyle(el).outlineStyle)) !== "none", "focus ring on the tag");
  await page.keyboard.press("Space");
  check((await t.getAttribute("aria-pressed")) === "true" && (await page.locator('[data-case="log"]').textContent()) === "toggled md true", "Space toggles on and calls onSelectedChange(true)");
  await page.keyboard.press("Enter");
  check((await t.getAttribute("aria-pressed")) === "false", "Enter toggles off");
  await ctx.close();
}

section("DISABLED");
{
  const { ctx, page } = await open(browser, FIX);
  for (const size of ["sm", "md"]) {
    const d = await box(tag(page, `disabled-removable-${size}`));
    check(d.fg === (await tokenColour(page, "text-disabled")) && d.bg === (await tokenColour(page, "bg-subtle", "backgroundColor")), `disabled ${size}: text-disabled on bg-subtle`, [JSON.stringify(d)]);
    const dis = await page.locator(`[data-case="disabled-removable-${size}"] [data-tag-remove]`).isDisabled();
    const dis2 = await tag(page, `disabled-on-${size}`).isDisabled();
    check(dis && dis2, `disabled ${size}: × and toggle are disabled buttons (skipped by Tab)`);
  }
  await ctx.close();
}

section("LONG LABELS AT 390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const r = await page.locator('[data-case="long"]').evaluate((el) => {
    const t = el.querySelector('[data-rssb="tag"]').getBoundingClientRect();
    return { tw: t.width, cw: el.getBoundingClientRect().width, h: t.height, page: document.documentElement.scrollWidth > window.innerWidth };
  });
  check(r.tw <= r.cw + 0.5 && r.h > 36 && !r.page, "a long label wraps inside its narrow column, no sideways scroll", [JSON.stringify(r)]);
  await ctx.close();
}

section("PAGE (every example in the rail and the markdown twin)");
{
  const { ctx, page } = await open(browser, PAGE);
  const ids = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.id));
  const rail = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href").slice(1)));
  const missing = ids.filter((id) => !rail.includes(id));
  check(ids.length >= 15 && missing.length === 0, `${ids.length} examples, all in the rail`, missing);
  const md = await (await fetch(`${base}${PAGE}.md`)).text();
  const titles = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.textContent.trim()));
  check(titles.filter((t) => !md.includes(t)).length === 0, "every example title is in the markdown twin", titles.filter((t) => !md.includes(t)));
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIX);
await browser.close();
done("Tag");
