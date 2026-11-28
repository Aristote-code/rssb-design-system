// Form section checks, run by npm run test:components (or: npm run test:components -- --only form-section).
// Fixtures: /components/form-section/fixtures, one [data-case] per layout x columns, consecutive
// sections and a long French title. Covers: the region's name and description, the heading level,
// type and colours (light and dark), the side layout (1fr | 2fr from lg, 32 apart; stacked below,
// 16 apart), the stacked layout, the field grid (1 or 2 columns from sm, 16 x 24, a col-span field),
// the rule between consecutive sections (24 above and below, border-default, none above the first),
// wrapping at 390, console errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/form-section/fixtures";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/form-section.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("form-section");
check(table.title?.fg === "text-primary" && table.description?.fg === "text-secondary" && table.divider?.border === "border-default", "the colour table: title text-primary, description text-secondary, divider border-default", [JSON.stringify(table)]);

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const el = document.createElement("span");
    el.style.color = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, token);

/** Geometry of one section: header and fields boxes, the grid cells. */
const measure = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="form-section"]`).first().evaluate((s) => {
    const r = (el) => el.getBoundingClientRect();
    const header = r(s.querySelector('[data-part="header"]'));
    const fieldsEl = s.querySelector('[data-part="fields"]');
    const fields = r(fieldsEl);
    const cells = [...fieldsEl.children].map(r);
    const title = s.querySelector('[data-part="title"]');
    const description = s.querySelector('[data-part="description"]');
    return {
      w: r(s).width,
      header: { left: header.left, right: header.right, top: header.top, bottom: header.bottom, width: header.width },
      fields: { left: fields.left, right: fields.right, top: fields.top, width: fields.width },
      cells: cells.map((c) => ({ left: Math.round(c.left), top: Math.round(c.top), right: Math.round(c.right), bottom: Math.round(c.bottom), width: Math.round(c.width) })),
      tag: title.tagName,
      name: document.getElementById(s.getAttribute("aria-labelledby"))?.textContent,
      desc: s.getAttribute("aria-describedby") ? document.getElementById(s.getAttribute("aria-describedby"))?.textContent : null,
      titleStyle: [getComputedStyle(title).fontSize, getComputedStyle(title).fontWeight, getComputedStyle(title).color],
      descStyle: description ? [getComputedStyle(description).fontSize, getComputedStyle(description).fontWeight, getComputedStyle(description).color] : null,
      titleToDesc: description ? Math.round(r(description).top - r(title).bottom) : null,
    };
  });

section("NAME, HEADING AND TYPE (light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const primary = await tokenColour(page, "text-primary");
  const secondary = await tokenColour(page, "text-secondary");
  const m = await measure(page, "side-1");
  check(m.name === "Bank account" && m.desc === "We pay your pension into this account" && m.tag === "H2", `${colorScheme}: a section named by its title (h2 by default) and described by its description`, [JSON.stringify([m.name, m.desc, m.tag])]);
  check(m.titleStyle.join() === `16px,700,${primary}` && m.descStyle?.join() === `14px,400,${secondary}` && m.titleToDesc === 4, `${colorScheme}: title content-bold text-primary, description caption-regular text-secondary, 4 apart`, [JSON.stringify([m.titleStyle, m.descStyle, m.titleToDesc])]);
  const h3 = await measure(page, "stacked-2");
  check(h3.tag === "H3" && h3.desc === null, `${colorScheme}: as="h3" sets the element; no description, no aria-describedby`, [h3.tag, String(h3.desc)]);
  await ctx.close();
}

section("LAYOUT AND GRID (1440)");
{
  const { ctx, page } = await open(browser, FIX, { width: 1440 });
  const side = await measure(page, "side-1");
  const ratio = side.fields.width / side.header.width;
  check(Math.round(side.fields.left - side.header.right) === 32 && Math.abs(side.header.top - side.fields.top) < 1 && ratio > 1.9 && ratio < 2.1, "side: the words beside the fields, a third and two thirds, 32 apart, tops level", [JSON.stringify({ gap: side.fields.left - side.header.right, ratio })]);
  check(side.cells.length === 2 && side.cells[1].top - side.cells[0].bottom === 24 && side.cells[0].left === side.cells[1].left, "1 column: fields stacked 24 apart", [JSON.stringify(side.cells)]);
  const two = await measure(page, "side-2");
  check(two.cells[0].top === two.cells[1].top && two.cells[1].left - two.cells[0].right === 16 && two.cells[2].width === Math.round(two.fields.width) && two.cells[2].top - two.cells[0].bottom === 24, "2 columns: two to a row 16 apart, rows 24 apart, a sm:col-span-2 field takes the whole row", [JSON.stringify(two.cells)]);
  const stacked = await measure(page, "stacked-1");
  check(Math.round(stacked.fields.top - stacked.header.bottom) === 16 && Math.round(stacked.fields.left) === Math.round(stacked.header.left), "stacked: the words above the fields, 16 apart", [JSON.stringify(stacked)]);
  const rules = await page.locator('[data-case="consecutive"] [data-rssb="form-section"]').evaluateAll((els) =>
    els.map((s, i) => {
      const cs = getComputedStyle(s);
      const prev = els[i - 1];
      return {
        width: cs.borderTopWidth,
        style: cs.borderTopStyle,
        colour: cs.borderTopColor,
        above: prev ? Math.round(s.getBoundingClientRect().top - prev.getBoundingClientRect().bottom) : null,
        below: Math.round(s.querySelector('[data-part="header"]').getBoundingClientRect().top - s.getBoundingClientRect().top - parseFloat(cs.borderTopWidth)),
      };
    }),
  );
  const edge = await page.evaluate(() => {
    const el = document.createElement("span");
    el.style.color = "var(--rssb-border-default)";
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  });
  check(
    rules[0].width === "0px" && rules.slice(1).every((r) => r.width === "1px" && r.style === "solid" && r.colour === edge && r.above === 24 && r.below === 24),
    "consecutive sections: a 1px border-default rule above each one after the first, 24 above and 24 below; none above the first",
    [JSON.stringify(rules)],
  );
  await ctx.close();
}

section("NARROW SCREENS");
for (const width of [800, 390]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const side = await measure(page, "side-1");
  check(Math.round(side.fields.top - side.header.bottom) === 16 && Math.round(side.fields.left) === Math.round(side.header.left), `${width}: side layout stacks below lg, the words 16 above the fields`, [JSON.stringify(side)]);
  const two = await measure(page, "side-2");
  const twoUp = two.cells[0].top === two.cells[1].top;
  check(width >= 640 ? twoUp : !twoUp, `${width}: 2 columns ${width >= 640 ? "from" : "stack below"} the sm breakpoint`, [JSON.stringify(two.cells)]);
  const fits = await page.locator('[data-case="long"]').evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= window.innerWidth);
  check(fits, `${width}: the long French title and description wrap; nothing overflows`);
  await ctx.close();
}

section("DOCS PAGE");
{
  const { ctx, page } = await open(browser, "/components/form-section");
  const n = await page.locator('[data-rssb="form-section"]').count();
  check(n >= 8, `the docs page renders ${n} form sections`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/form-section");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/form-section");
await axe(browser, FIX);

await browser.close();
done("Form section");
