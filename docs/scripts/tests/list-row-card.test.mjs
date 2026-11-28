// List row card checks, run by npm run test:components (or: --only list-row-card).
// Fixtures: /components/list-row-card/fixtures. Covers: the row (bg-surface, border-default,
// radius-lg, 16 from the edge, parts 12 apart); title caption-bold and description caption-regular
// text-secondary; the 40 icon shell with a bulk 20 icon, decorative; the avatar slot; badge, value
// (tabular) and action at the end; the group is a <ul> with one <li> per row; a link row: one link
// named by the title covering the row, hover border-strong, the focus ring round the row, the
// action a separate tab stop that takes clicks; selected: tint, border-selected, the tick, and
// aria-current on a link or a hidden ", Selected"; long French text at 390 stays inside; light
// and dark; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/list-row-card/fixtures";
section("SOURCE");
await registryUsesPreset("list-row-card");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const colourOf = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const el = document.createElement("span");
      el.style[p] = `var(--rssb-${t})`;
      document.body.append(el);
      const c = getComputedStyle(el)[p];
      el.remove();
      return c;
    },
    [token, prop],
  );
const row = (page, k, n = 0) => page.locator(`[data-case="${k}"] [data-rssb="list-row-card"]`).nth(n);

for (const scheme of ["light", "dark"]) {
  section(`ROW (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const r = await row(page, "full").evaluate((el) => {
    const s = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const t = el.querySelector('[data-part="title"]');
    const d = el.querySelector('[data-part="description"]');
    const icon = el.querySelector('[data-part="icon"]');
    const text = el.querySelector('[data-part="text"]').getBoundingClientRect();
    const ib = icon.getBoundingClientRect();
    const value = el.querySelector('[data-part="value"] span:last-child');
    const action = el.querySelector('[data-part="action"]').getBoundingClientRect();
    return {
      bg: s.backgroundColor, border: s.borderTopColor, radius: s.borderTopLeftRadius, pad: s.paddingTop,
      title: [getComputedStyle(t).fontSize, getComputedStyle(t).fontWeight, getComputedStyle(t).color],
      desc: [getComputedStyle(d).fontSize, getComputedStyle(d).fontWeight, getComputedStyle(d).color],
      icon: { size: Math.round(ib.width), hidden: icon.getAttribute("aria-hidden"), svg: Math.round(icon.querySelector("svg").getBoundingClientRect().width), gap: Math.round(text.left - ib.right), left: Math.round(ib.left - box.left) },
      valueNums: getComputedStyle(value).fontVariantNumeric, actionEnd: Math.round(box.right - action.right),
    };
  });
  check(r.bg === (await colourOf(page, "bg-surface", "backgroundColor")) && r.border === (await colourOf(page, "border-default")), "bg-surface with a border-default edge");
  check(r.radius === (await colourOf(page, "radius-lg", "borderTopLeftRadius")) && r.pad === "15px", `radius-lg, 16 from the outer edge (${r.radius}, ${r.pad} + 1)`);
  check(r.title[0] === "14px" && r.title[1] === "700" && r.title[2] === (await colourOf(page, "text-primary")), "title caption-bold text-primary");
  check(r.desc[0] === "14px" && r.desc[1] === "400" && r.desc[2] === (await colourOf(page, "text-secondary")), "description caption-regular text-secondary");
  check(r.icon.size === 40 && r.icon.svg === 20 && r.icon.hidden === "true" && r.icon.gap === 12 && r.icon.left === 16, `icon: 40 shell, 20 icon, decorative, 12 before the text, 16 in (${JSON.stringify(r.icon)})`);
  check(r.valueNums.includes("tabular-nums") && r.actionEnd === 16, "value in tabular figures; action 16 from the end");

  const sel = await row(page, "selected").evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopColor, desc: getComputedStyle(el.querySelector('[data-part="description"]')).color, tick: el.querySelector('[data-part="tick"]')?.getAttribute("aria-hidden"), sr: el.querySelector('[data-part="title"] .sr-only')?.textContent }));
  check(sel.bg === (await colourOf(page, "bg-primary-subtle", "backgroundColor")) && sel.border === (await colourOf(page, "border-selected")), "selected: bg-primary-subtle with a border-selected edge");
  check(sel.desc === (await colourOf(page, "text-primary")), "selected: description turns text-primary on the tint");
  check(sel.tick === "true" && sel.sr === ", Selected", `selected: the tick, and ", Selected" read after the title (${sel.sr})`);
  await ctx.close();
}

section("GROUP, LINK ROWS AND KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  const g = await page.locator('[data-case="link"] ul').evaluate((ul) => ({ name: ul.getAttribute("aria-label"), lis: [...ul.children].every((c) => c.tagName === "LI"), n: ul.children.length }));
  check(g.name === "Branches" && g.lis && g.n === 2, "the group is a named <ul>, one <li> per row");
  const link = row(page, "link", 0);
  const l = await link.evaluate((el) => {
    const a = el.querySelector("[data-row-link]");
    const after = getComputedStyle(a, "::after");
    return { links: el.querySelectorAll("a").length, name: a.textContent, pos: after.position };
  });
  check(l.links === 1 && l.name === "Kigali head office" && l.pos === "absolute", "a link row: one link named by the title, stretched over the row");
  const before = await link.evaluate((el) => getComputedStyle(el).borderTopColor);
  const box = await link.boundingBox();
  await page.mouse.move(box.x + 60, box.y + box.height - 6);
  await page.waitForTimeout(250);
  const hover = await link.evaluate((el) => getComputedStyle(el).borderTopColor);
  check(hover === (await colourOf(page, "border-strong")) && hover !== before, "hover turns the edge border-strong");
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await link.locator("[data-row-link]").focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const ring = await link.evaluate((el) => getComputedStyle(el).outlineStyle);
  check(ring !== "none", `keyboard focus draws the ring round the row (${ring})`);
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  check(next === "Edit Kigali head office", `the action is the next tab stop (${next})`);
  const actionBox = await link.locator('[data-part="action"] button').boundingBox();
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("button")?.getAttribute("aria-label"), [actionBox.x + actionBox.width / 2, actionBox.y + actionBox.height / 2]);
  check(hit === "Edit Kigali head office", "the action sits above the row's link and takes the click");
  await page.locator('[data-case="link"] [data-rssb="list-row-card"]').nth(1).locator('[data-part="text"]').click();
  check(page.url().endsWith("#musanze"), "a press anywhere on a link row follows its link");
  const cur = await row(page, "selected-link").evaluate((el) => ({ current: el.querySelector("a").getAttribute("aria-current"), sr: el.querySelector(".sr-only") }));
  check(cur.current === "true" && cur.sr === null, 'selected link row: aria-current="true", no extra hidden word');
  const av = await row(page, "avatar").evaluate((el) => ({ hidden: el.querySelector('[data-rssb="avatar"]').getAttribute("aria-hidden"), size: Math.round(el.querySelector('[data-rssb="avatar"]').getBoundingClientRect().width) }));
  check(av.hidden === "true" && av.size === 40, "avatar slot: a decorative md Avatar");
  await ctx.close();
}

section("LONG TEXT (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const out = await row(page, "long").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return [...el.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > r.right + 1).length;
  });
  check(out === 0, `long French row stays inside its width (${out})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/list-row-card");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/list-row-card");
await axe(browser, FIX);

await browser.close();
done("List row card");
