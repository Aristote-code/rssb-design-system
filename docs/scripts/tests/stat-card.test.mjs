// Stat card checks, run by npm run test:components (or: npm run test:components -- --only stat-card).
// Fixtures: /components/stat-card/fixtures. Covers: the card is a fill tile (bg-subtle, no edge, no
// shadow, radius-xl, padding 24 from 640) and the tile a subtle Card; label and value in a dl with
// their type and colours (the figure heading-4 at 1440, hero-bold below 640, tabular figures); the
// icon: a 20 outline icon in icon-default 8 before the label, on its line, decorative; the change on
// its own line under the figure (caption-regular): arrow per trend, hidden word before the amount,
// colour per tone (default from trend, overridden by tone), context in text-secondary; the action at
// the end of the label row; the tile has no icon, change or action; the banner is the hero block
// (bg-primary-subtle, no edge, radius-xl, figure heading-3); long French text at 390 wraps with no
// overflow; it prints whether tabular figures switch glyphs in the loaded DM Sans; console errors
// and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/stat-card/fixtures";
section("SOURCE");
await registryUsesPreset("stat-card");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const card = (page, k) => page.locator(`[data-case="${k}"] [data-rssb="stat-card"]`);
const tileCard = (page, k) => page.locator(`[data-case="${k}"] [data-rssb="stat-card"] > [data-rssb="card"]`);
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

for (const scheme of ["light", "dark"]) {
  section(`CARD AND TILE (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const c = await card(page, "simple").evaluate((el) => {
    const s = getComputedStyle(el);
    const dt = el.querySelector("dt");
    const v = el.querySelector('[data-part="value"]');
    return { variant: el.getAttribute("data-variant"), bg: s.backgroundColor, edge: s.borderTopWidth, shadow: s.boxShadow, radius: s.borderTopLeftRadius, pad: s.paddingTop, dt: { tag: dt.parentElement.tagName, size: getComputedStyle(dt).fontSize, weight: getComputedStyle(dt).fontWeight, color: getComputedStyle(dt).color }, v: { size: getComputedStyle(v).fontSize, line: getComputedStyle(v).lineHeight, weight: getComputedStyle(v).fontWeight, color: getComputedStyle(v).color, nums: getComputedStyle(v).fontVariantNumeric }, gap: Math.round(v.getBoundingClientRect().top - dt.getBoundingClientRect().bottom) };
  });
  check(c.variant === "card" && c.bg === (await colourOf(page, "bg-subtle", "backgroundColor")) && (c.edge === "0px" || c.edge === "") && c.shadow === "none", `card: a bg-subtle fill tile, no edge, no shadow (${c.bg} ${c.edge} ${c.shadow})`);
  check(c.radius === "16px", `card: radius-xl (${c.radius})`);
  check(c.pad === "24px", `card padding is 24 at 1440 (${c.pad})`);
  check(c.dt.tag === "DL", "label and value are a dl");
  check(c.dt.size === "14px" && c.dt.weight === "500" && c.dt.color === (await colourOf(page, "text-secondary")), "label is caption-medium text-secondary");
  check(c.v.size === "32px" && c.v.line === "38px" && c.v.weight === "700" && c.v.color === (await colourOf(page, "text-primary")) && c.v.nums.includes("tabular-nums"), `value is heading-4 (32/38 bold) text-primary at 1440, tabular figures (${c.v.size}/${c.v.line})`);
  check(c.gap === 8, `label to value 8 (${c.gap})`);

  const full = await card(page, "full").evaluate((el) => {
    const icon = el.querySelector('[data-part="icon"]');
    const i = icon.getBoundingClientRect();
    const svg = icon.querySelector("svg");
    const dt = el.querySelector("dt");
    const text = dt.lastElementChild.getBoundingClientRect();
    const action = el.querySelector('[data-part="action"]').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const value = el.querySelector('[data-part="value"]').getBoundingClientRect();
    const change = el.querySelector('[data-part="change"]');
    const ch = change.getBoundingClientRect();
    return { w: Math.round(svg.getBoundingClientRect().width), hidden: icon.getAttribute("aria-hidden"), inDt: dt.contains(icon), before: Math.round(text.left - i.right), sameLine: Math.abs((i.top + i.bottom) / 2 - (text.top + text.bottom) / 2) <= 1, colour: getComputedStyle(icon).color, bg: getComputedStyle(icon).backgroundColor, bulk: svg.querySelectorAll("[opacity]").length, actionEnd: Math.round(r.right - action.right), actionTop: Math.round(action.top - r.top), under: Math.round(ch.top - value.bottom), changeType: [getComputedStyle(change).fontSize, getComputedStyle(change).fontWeight] };
  });
  check(full.w === 20 && full.hidden === "true" && full.inDt && full.bulk > 0, `icon: a 20 bulk icon in the label (it names the subject), decorative (${full.w}, bulk parts ${full.bulk})`);
  check(full.before === 8 && full.sameLine, `icon sits 8 before the label, on its line (${full.before})`);
  check(full.colour === (await colourOf(page, "icon-default")) && full.bg === "rgba(0, 0, 0, 0)", "icon is icon-default, no disc behind it");
  check(full.actionEnd === 24 && full.actionTop === 24, `the action sits at the end of the label row, 24 in (${full.actionEnd}, ${full.actionTop})`);
  check(full.under >= 0 && full.under <= 8 && full.changeType.join() === "14px,400", `the change is its own caption-regular line under the figure (${full.under}, ${full.changeType})`);

  const glyphs = await page.evaluate(() => {
    const m = (t) => {
      const e = document.createElement("span");
      e.className = "text-heading-4 tabular-nums";
      e.style.position = "absolute";
      e.textContent = t;
      document.body.append(e);
      const w = e.getBoundingClientRect().width;
      e.remove();
      return w;
    };
    return [m("1111"), m("8888")];
  });
  // Informational: DM Sans as served by Google Fonts (next/font) has no tnum feature, so the widths
  // differ until the product loads a DM Sans build with tabular figures (reported as a gap).
  console.log(`  info  tabular figures in the loaded DM Sans: "1111" ${glyphs[0].toFixed(2)}, "8888" ${glyphs[1].toFixed(2)}${Math.abs(glyphs[0] - glyphs[1]) < 0.5 ? " (equal)" : " (not equal: the font has no tnum)"}`);

  const want = { "up-auto": ["arrow-up", "text-success", "Up"], "down-auto": ["arrow-down", "text-error", "Down"], "flat-auto": ["minus", "text-secondary", "No change"], "down-positive": ["arrow-down", "text-success", "Down"], "up-negative": ["arrow-up", "text-error", "Up"], "up-neutral": ["arrow-up", "text-secondary", "Up"] };
  for (const [k, [icon, tone, word]] of Object.entries(want)) {
    const m = await page.locator(`[data-case="trend-${k}"] [data-part="change"]`).evaluate((el) => {
      const toneEl = el.firstElementChild;
      return { color: getComputedStyle(toneEl).color, read: el.textContent.replace(/\s+/g, " ").trim(), ctx: getComputedStyle(el.lastElementChild).color, svg: toneEl.querySelector("svg")?.outerHTML.length ?? 0 };
    });
    check(m.color === (await colourOf(page, tone)), `trend ${k}: ${tone}`);
    check(m.read.startsWith(`${word} 3%`) && m.read.endsWith("vs last month"), `trend ${k}: read as "${m.read}" (word, amount, context; never colour alone)`);
    check(m.ctx === (await colourOf(page, "text-secondary")) && m.svg > 0, `trend ${k}: arrow drawn, context text-secondary`);
  }
  const icons = await page.evaluate(() => [...document.querySelectorAll('[data-part="change"] svg')].map((s) => s.getAttribute("aria-hidden")));
  check(icons.every((h) => h === "true"), "change arrows are hidden from screen readers (the word says the direction)");

  const tile = await tileCard(page, "tile").evaluate((el) => {
    const s = getComputedStyle(el);
    const v = el.querySelector('[data-part="value"]');
    return { bg: s.backgroundColor, v: [getComputedStyle(v).fontSize, getComputedStyle(v).fontWeight], extra: el.querySelectorAll('[data-part="icon"],[data-part="change"],[data-part="action"]').length };
  });
  check(tile.bg === (await colourOf(page, scheme === "dark" ? "bg-page" : "bg-subtle", "backgroundColor")), `tile is the subtle fill (${scheme === "dark" ? "bg-page" : "bg-subtle"})`);
  check(tile.v.join() === "16px,700" && tile.extra === 0, "tile value is content-bold; no icon, change or action");
  const banner = await page.locator('[data-case="banner"] [data-rssb="stat-card"]').evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const icon = el.querySelector('[data-part="icon"]');
    const v = el.querySelector('[data-part="value"]');
    const action = el.querySelector('[data-part="action"]').getBoundingClientRect();
    return { variant: el.getAttribute("data-variant"), bg: s.backgroundColor, edge: s.borderTopWidth, radius: s.borderTopLeftRadius, pad: s.paddingTop, icon: icon ? [getComputedStyle(icon).color, Math.round(icon.querySelector("svg").getBoundingClientRect().width)] : null, label: getComputedStyle(el.querySelector("dt")).color, desc: getComputedStyle(el.querySelector('[data-part="description"]')).color, v: [getComputedStyle(v).fontSize, getComputedStyle(v).lineHeight, getComputedStyle(v).fontWeight], actionEnd: Math.round(r.right - action.right), dl: el.querySelector("dt").parentElement.tagName, change: el.querySelectorAll('[data-part="change"]').length };
  });
  check(banner.variant === "banner" && banner.bg === (await colourOf(page, "bg-primary-subtle", "backgroundColor")) && (banner.edge === "0px" || banner.edge === "") && banner.radius === "16px", `banner: bg-primary-subtle, no edge, radius-xl (${banner.edge} ${banner.radius})`);
  check(banner.pad === "24px" && banner.actionEnd === 24, `banner: 24 from the edge at 1440, the action at the end (${banner.pad}, ${banner.actionEnd})`);
  const tp = await colourOf(page, "text-primary");
  check(banner.icon && banner.icon[0] === tp && banner.icon[1] === 20, "banner: the 20 outline icon takes the label's text-primary on the tint");
  check(banner.label === tp && banner.desc === tp, "banner: label and description text-primary on the tint");
  check(banner.v.join() === "40px,48px,700" && banner.dl === "DL" && banner.change === 0, `banner: the page's hero figure, heading-3 (40/48 bold), in the dl, no change (${banner.v})`);
  await ctx.close();
}

section("BANNER (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const b = await page.locator('[data-case="banner"] [data-rssb="stat-card"]').evaluate((el) => {
    const top = el.querySelector('[data-part="top"]').getBoundingClientRect();
    const action = el.querySelector('[data-part="action"]').getBoundingClientRect();
    return { below: action.top >= top.bottom - 1, pad: getComputedStyle(el).paddingTop };
  });
  check(b.below && b.pad === "16px", `banner: the action drops under the text on a phone, padding 16 (${b.pad})`);
  await ctx.close();
}

section("COMPACT CARD (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const c = await page.evaluate(() => {
    const card = [...document.querySelectorAll('[data-rssb="stat-card"][data-variant="card"]')].find((n) => n.querySelector('[data-part="icon"]'));
    const i = card.querySelector('[data-part="icon"]').getBoundingClientRect();
    const l = card.querySelector('[data-part="label"] > span:last-child').getBoundingClientRect();
    const v = card.querySelector('[data-part="value"]');
    return { beside: i.right <= l.left, h: Math.round(card.getBoundingClientRect().height), pad: getComputedStyle(card).paddingTop, v: getComputedStyle(v).fontSize };
  });
  check(c.beside && c.h <= 140 && c.pad === "16px", `below 640 a card stays short: the icon on the label line, padding 16, ${c.h} tall`);
  check(c.v === "28px", `below 640 the figure is hero-bold (${c.v})`);
  await ctx.close();
}

section("LONG TEXT (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const long = await card(page, "long").evaluate((el) => {
    const r = el.getBoundingClientRect();
    const out = [...el.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > r.right + 1).length;
    const v = el.querySelector('[data-part="value"]').getBoundingClientRect();
    const ch = el.querySelector('[data-part="change"]').getBoundingClientRect();
    return { out, below: ch.top >= v.bottom - 1, size: getComputedStyle(el.querySelector('[data-part="value"]')).fontSize };
  });
  check(long.out === 0, `long French card stays inside its width (${long.out})`);
  check(long.below && long.size === "28px", "the change wraps under the value; the value keeps its size");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/stat-card");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/stat-card");
await axe(browser, FIX);

await browser.close();
done("Stat card");
