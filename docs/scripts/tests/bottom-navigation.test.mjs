// Bottom navigation checks (npm run test:components -- --only bottom-navigation). Fixtures: /components/bottom-navigation/fixtures.
// nav landmark + list of links, current = aria-current + bold icon + text-link, linear icons at rest,
// counts and dots in the name, 56 targets, equal widths, label type, long labels at 390, router
// links (asChild), fixed position with the safe area, hover, focus, dark, console errors, axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/bottom-navigation/fixtures";
section("SOURCE");
await registryUsesPreset("bottom-navigation");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const nav = (page, k) => page.locator(`[data-case="${k}"] nav[data-rssb="bottom-navigation"]`);
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const el = document.createElement("span");
    el.style.color = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, token);

section("STRUCTURE");
{
  const { ctx, page } = await open(browser, FIX);
  const s = await nav(page, "five").evaluate((el) => {
    const items = [...el.querySelectorAll('[data-part="item"]')];
    return {
      label: el.getAttribute("aria-label"),
      ul: el.querySelector("ul")?.children.length,
      tags: items.map((a) => a.tagName),
      hrefs: items.map((a) => a.getAttribute("href")),
      current: items.map((a) => a.getAttribute("aria-current")),
      names: items.map((a) => a.textContent.replace(/\s+/g, " ").trim()),
      iconsHidden: [...el.querySelectorAll("svg")].every((s) => s.getAttribute("aria-hidden") === "true"),
      border: getComputedStyle(el).borderTopWidth,
    };
  });
  check(s.label === "Five" && s.ul === 5, "a nav landmark with its name and a list of five", [s.label, s.ul]);
  check(s.tags.every((t) => t === "A") && s.hrefs[0] === "#home", "every item is a link");
  check(JSON.stringify(s.current) === JSON.stringify(["page", null, null, null, null]), 'only the current item has aria-current="page"', [JSON.stringify(s.current)]);
  const named = [await page.getByRole("link", { name: "Claims, 3 new", exact: true }).count(), await page.getByRole("link", { name: "Card, new card", exact: true }).count()];
  check(named[0] === 1 && named[1] === 1, 'a count and a dot are read after the label ("Claims, 3 new", "Card, new card")', [named.join()]);
  check(s.iconsHidden, "icons are decorative");
  check(s.border === "1px", "a 1px line on top", [s.border]);

  const m = await nav(page, "five").evaluate((el) => {
    const items = [...el.querySelectorAll('[data-part="item"]')];
    const cs = (n) => getComputedStyle(n);
    return items.map((a) => {
      const svg = a.querySelector('[data-part="icon"] svg');
      const label = a.querySelector('[data-part="label"]');
      return { w: Math.round(a.getBoundingClientRect().width), h: a.getBoundingClientRect().height, icon: svg.getBoundingClientRect().width, variant: svg.dataset.variant ?? svg.getAttribute("data-variant"), iconColour: cs(svg).color, labelColour: cs(label).color, size: cs(label).fontSize, line: cs(label).lineHeight, weight: cs(label).fontWeight };
    });
  });
  check(m.every((x) => x.h >= 56), "every item at least 56 tall", [m.map((x) => x.h).join()]);
  check(new Set(m.map((x) => x.w)).size === 1, "items share the width equally", [m.map((x) => x.w).join()]);
  check(m.every((x) => x.icon === 24), "24 icons");
  check(m.every((x) => x.size === "12px" && x.line === "16px" && x.weight === "500"), "labels label-sm 12/16/500", [JSON.stringify(m[0])]);
  const link = await tokenColour(page, "text-link");
  check(m[0].labelColour === link && m[0].iconColour === link, "current: label and icon text-link");
  check(m[1].labelColour === (await tokenColour(page, "text-secondary")) && m[1].iconColour === (await tokenColour(page, "icon-default")), "rest: text-secondary label, icon-default icon");
  const variants = await nav(page, "five").locator('[data-part="icon"] svg').evaluateAll((s) => s.map((x) => x.getAttribute("data-variant") ?? "linear"));
  check(variants[0] === "bold" && variants.slice(1).every((v) => v === "linear"), "current icon bold, the rest linear", [variants.join()]);
  // Count pill and dot.
  const pill = await nav(page, "five").locator('[data-part="count"]').evaluate((el) => ({ text: el.textContent, bg: getComputedStyle(el).backgroundColor, fg: getComputedStyle(el).color, hidden: el.getAttribute("aria-hidden"), size: getComputedStyle(el).fontSize }));
  check(pill.text === "3" && pill.hidden === "true" && pill.size === "10px", "count pill: the number in label-xs, hidden from screen readers (read in the name)", [JSON.stringify(pill)]);
  check(pill.fg === (await tokenColour(page, "text-on-error")), "count: text-on-error on bg-error");
  const big = await nav(page, "three").locator('[data-part="count"]').textContent();
  check(big === "99+", "counts above 99 show 99+", [big]);
  check((await nav(page, "five").locator('[data-part="dot"]').count()) === 1, "dot draws a dot");
  // Hover.
  const second = nav(page, "five").locator('[data-part="item"]').nth(1);
  await second.hover();
  await page.waitForTimeout(250);
  const hov = await second.locator('[data-part="label"]').evaluate((el) => getComputedStyle(el).color);
  check(hov === (await tokenColour(page, "text-primary")), "hover: text-primary", [hov]);
  await ctx.close();
}

section("KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  await nav(page, "five").locator("a").first().focus();
  await page.keyboard.press("Tab");
  const f = await page.evaluate(() => ({ text: document.activeElement.textContent.trim(), outline: getComputedStyle(document.activeElement).outlineStyle, w: getComputedStyle(document.activeElement).outlineWidth }));
  check(f.text === "Contributions" && f.outline !== "none", "Tab moves to the next item, which shows the focus ring", [JSON.stringify(f)]);
  await ctx.close();
}

section("ROUTER LINKS (asChild) AND FIXED");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await nav(page, "router").locator('[data-part="item"]').evaluateAll((els) => els.map((a) => ({ tag: a.tagName, href: a.getAttribute("href"), cur: a.getAttribute("aria-current"), label: a.querySelector('[data-part="label"]')?.textContent, icon: !!a.querySelector('[data-part="icon"] svg') })));
  check(r.length === 3 && r.every((x) => x.tag === "A" && x.icon) && r[0].href === "#home" && r[0].cur === "page" && r[1].label === "Contributions", "asChild: the router link is the item, with the icon and the label inside", [JSON.stringify(r[0])]);
  const fx = await nav(page, "fixed").evaluate((el) => ({ pos: getComputedStyle(el).position, bottom: el.getBoundingClientRect().bottom, vh: window.innerHeight, z: getComputedStyle(el).zIndex, pb: el.className.includes("safe-area-inset-bottom") }));
  check(fx.pos === "fixed" && Math.round(fx.bottom) === fx.vh && fx.z !== "auto", "position fixed (default): at the foot of the window, on a stacking layer", [JSON.stringify(fx)]);
  check(fx.pb, "the safe area is added under the items");
  await ctx.close();
}

section("390 AND LONG LABELS");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const l = await nav(page, "long").evaluate((el) => {
    const labels = [...el.querySelectorAll('[data-part="label"]')];
    return { over: labels.some((x) => x.scrollWidth > x.clientWidth + 1), lines: labels.map((x) => Math.round(x.getBoundingClientRect().height / 16)), page: document.documentElement.scrollWidth > window.innerWidth };
  });
  check(!l.over && !l.page, "long French labels wrap inside their item, no overflow at 390", [JSON.stringify(l)]);
  check(Math.max(...l.lines) >= 2, "a long label takes a second line rather than being cut", [l.lines.join()]);
  await ctx.close();
}

section("DARK");
{
  const { ctx, page } = await open(browser, FIX, { colorScheme: "dark" });
  const d = await nav(page, "five").evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, cur: getComputedStyle(el.querySelector('[data-current] [data-part="label"]')).color }));
  const bg = await page.evaluate(() => {
    const e = document.createElement("div");
    e.style.background = "var(--rssb-bg-surface)";
    document.body.append(e);
    const c = getComputedStyle(e).backgroundColor;
    e.remove();
    return c;
  });
  check(d.bg === bg && d.cur === (await tokenColour(page, "text-link")), "dark: bg-surface bar, text-link current");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/bottom-navigation");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/bottom-navigation");

await browser.close();
done("Bottom navigation");
