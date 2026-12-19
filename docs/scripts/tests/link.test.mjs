// Link checks (npm run test:components -- --only link). Fixtures: /components/link/fixtures.
// A real <a href>: variants, sizes, underline, colours and hover, arrows and the external new-tab
// wiring (target, rel, icon, hidden words), router links, attributes, keyboard, long labels at 390,
// page rail and twin, console errors and axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/link/fixtures";
const PAGE = "/components/link";
section("SOURCE");
await registryUsesPreset("link");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const link = (page, kase) => page.locator(`[data-case="${kase}"] [data-rssb="link"]`).first();
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const el = document.createElement("span");
    el.style.color = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, token);
const m = (loc) =>
  loc.evaluate((el) => {
    const s = getComputedStyle(el);
    const p = getComputedStyle(el.parentElement);
    return {
      tag: el.tagName, href: el.getAttribute("href"), target: el.getAttribute("target"), rel: el.getAttribute("rel"),
      font: s.fontSize, line: s.lineHeight, weight: s.fontWeight, pFont: p.fontSize, pWeight: p.fontWeight,
      deco: s.textDecorationLine, offset: s.textUnderlineOffset, colour: s.color, h: el.getBoundingClientRect().height,
      icons: [...el.querySelectorAll("svg")].map((v) => ({ name: v.dataset.icon, w: v.getBoundingClientRect().width, hidden: v.getAttribute("aria-hidden") })),
      first: el.firstElementChild?.tagName, last: el.lastElementChild?.tagName,
      sr: el.querySelector(".sr-only")?.textContent ?? null, gap: s.columnGap,
      before: getComputedStyle(el, "::before").content, beforeTop: getComputedStyle(el, "::before").top,
    };
  });

section("CELL (a table reference: caption-medium, no underline at rest, underlined on hover and focus)");
{
  const { ctx, page } = await open(browser, FIX);
  const c = link(page, "cell");
  const r = await m(c);
  check(r.tag === "A" && r.font === "14px" && r.weight === "500" && r.colour === (await tokenColour(page, "text-link")), `cell: caption-medium text-link (${r.font}/${r.weight})`);
  check(r.deco === "none", `cell: no underline at rest (${r.deco})`);
  await c.hover();
  await page.waitForTimeout(300);
  check((await c.evaluate((el) => getComputedStyle(el).textDecorationLine)) === "underline", "cell: underlined on hover");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  await c.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  check((await c.evaluate((el) => getComputedStyle(el).textDecorationLine)) === "underline", "cell: underlined on keyboard focus");
  await ctx.close();
}

section("INLINE (takes its sentence's type; underlined; text-link)");
{
  const { ctx, page } = await open(browser, FIX);
  const link1 = await tokenColour(page, "text-link");
  for (const k of ["inline", "inline-caption"]) {
    const r = await m(link(page, k));
    check(r.tag === "A" && r.href, `${k}: an <a href>`);
    check(r.font === r.pFont && r.weight === r.pWeight, `${k}: same size and weight as its sentence`, [JSON.stringify(r)]);
    check(r.deco === "underline" && r.offset === "4px" && r.colour === link1, `${k}: underlined 4 below, text-link`, [JSON.stringify(r)]);
  }
  const e = await m(link(page, "inline-external"));
  check(e.target === "_blank" && e.rel === "noopener noreferrer", "external: target _blank, rel noopener noreferrer", [e.target, e.rel]);
  check(e.icons.length === 1 && e.icons[0].name === "export" && e.icons[0].w === 16 && e.icons[0].hidden === "true", "external inline: export icon 16, aria-hidden", [JSON.stringify(e.icons)]);
  check(e.sr?.trim() === "(opens in a new tab)", 'external: visually hidden "(opens in a new tab)"', [e.sr]);
  const name = await page.getByRole("link", { name: "Rwanda Revenue Authority (opens in a new tab)" }).count();
  check(name === 1, "the accessible name includes the new-tab words");
  const a = link(page, "inline");
  await a.hover();
  await page.waitForTimeout(300);
  check((await a.evaluate((el) => getComputedStyle(el).color)) === (await tokenColour(page, "text-link-hover")), "hover: text-link-hover");
  await ctx.close();
}

section("STANDALONE (sm 14/20 bold, 16 icons; md 16/24 bold, 20 icons)");
{
  const { ctx, page } = await open(browser, FIX);
  const SZ = { sm: { font: "14px", line: "20px", icon: 16 }, md: { font: "16px", line: "24px", icon: 20 } };
  for (const size of ["sm", "md"]) {
    const s = await m(link(page, `standalone-${size}`));
    check(s.font === SZ[size].font && s.line === SZ[size].line && s.weight === "700" && s.deco === "underline", `standalone ${size}: ${SZ[size].font}/${SZ[size].line} bold, underlined`, [JSON.stringify(s)]);
    check(s.h === parseInt(SZ[size].line), `standalone ${size}: as tall as its line`, [s.h]);
    if (size === "sm") check(s.beforeTop === "-2px", "standalone sm: target reaches 24 (::before 2 above and below)", [s.beforeTop]);
    const f = await m(link(page, `forward-${size}`));
    check(f.icons[0]?.name === "arrow-right" && f.last === "svg" && f.icons[0].w === SZ[size].icon && f.gap === "4px", `forward ${size}: arrow-right after the label, ${SZ[size].icon}, 4 apart`, [JSON.stringify(f)]);
    const b = await m(link(page, `back-${size}`));
    check(b.icons[0]?.name === "arrow-left" && b.first === "svg" && b.icons[0].w === SZ[size].icon, `back ${size}: arrow-left before the label`, [JSON.stringify(b)]);
    const x = await m(link(page, `external-${size}`));
    check(x.icons.length === 1 && x.icons[0].name === "export" && x.icons[0].w === SZ[size].icon && x.target === "_blank", `external ${size}: export icon ${SZ[size].icon}, new tab`, [JSON.stringify(x)]);
  }
  await ctx.close();
}

section("KEYBOARD AND ATTRIBUTES");
{
  const { ctx, page } = await open(browser, FIX);
  const a = link(page, "standalone-md");
  await a.focus();
  const f = await a.evaluate((el) => ({ focused: document.activeElement === el, outline: getComputedStyle(el).outlineStyle, radius: getComputedStyle(el).borderTopLeftRadius }));
  check(f.focused && f.outline !== "none" && f.radius === "4px", "focusable, focus ring with radius-sm", [JSON.stringify(f)]);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  check(page.url().endsWith("#claims"), "Enter follows the link", [page.url()]);
  const r = await m(link(page, "router"));
  check(r.href === "#dependants" && r.icons[0]?.name === "arrow-right", "asChild renders the router link with the Link's look", [JSON.stringify(r)]);
  const at = await link(page, "attrs").evaluate((el) => ({ id: el.id, title: el.title, ms: getComputedStyle(el).marginInlineStart, hl: el.hreflang }));
  check(at.id === "rates-link" && at.title === "Rates" && at.ms === "8px" && at.hl === "en", "attributes and className pass through", [JSON.stringify(at)]);
  const tr = await m(link(page, "translated"));
  check(tr.sr?.trim() === "(s'ouvre dans un nouvel onglet)", "text.newTab is translatable", [tr.sr]);
  await ctx.close();
}

section("LONG LABELS AT 390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!over, "no sideways scroll at 390");
  const n = await link(page, "narrow").evaluate((el) => ({ fits: el.getBoundingClientRect().width <= el.parentElement.getBoundingClientRect().width + 0.5, h: el.getBoundingClientRect().height }));
  check(n.fits && n.h > 20, "a long standalone label wraps inside a 272 column", [JSON.stringify(n)]);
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
done("Link");
