// Stat card checks, run by npm run test:components (or: npm run test:components -- --only stat-card).
// Fixtures: /components/stat-card/fixtures. Covers: the card is a Card (outline, padding 16) and the
// tile a subtle Card; label and value in a dl with their type and colours; the featured icon (48
// holder, bulk 24, decorative, 16 above the label); the change: arrow per trend, hidden word before
// the amount, colour per tone (default from trend, overridden by tone), context in text-secondary,
// 16 after the value; the action at the top end; the tile has no icon, change or action; long French
// text at 390 wraps with no overflow; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/stat-card/fixtures";
section("SOURCE");
await registryUsesPreset("stat-card");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const card = (page, k) => page.locator(`[data-case="${k}"] [data-rssb="stat-card"] > [data-rssb="card"]`);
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
    return { rssb: el.closest('[data-rssb="card"]') === el || el.getAttribute("data-variant"), bg: s.backgroundColor, border: s.borderTopColor, pad: s.paddingTop, dt: { tag: dt.parentElement.tagName, size: getComputedStyle(dt).fontSize, weight: getComputedStyle(dt).fontWeight, color: getComputedStyle(dt).color }, v: { size: getComputedStyle(v).fontSize, weight: getComputedStyle(v).fontWeight, color: getComputedStyle(v).color, nums: getComputedStyle(v).fontVariantNumeric }, gap: Math.round(v.getBoundingClientRect().top - dt.getBoundingClientRect().bottom) };
  });
  check(c.bg === (await colourOf(page, "bg-surface", "backgroundColor")) && c.border === (await colourOf(page, "border-default")), "card: bg-surface with a border-default edge");
  check(c.pad === "15px", `card padding is 16 from the outer edge (Card padding md: ${c.pad} + 1px edge)`);
  check(c.dt.tag === "DL", "label and value are a dl");
  check(c.dt.size === "14px" && c.dt.weight === "500" && c.dt.color === (await colourOf(page, "text-secondary")), "label is caption-medium text-secondary");
  check(c.v.size === "28px" && c.v.weight === "700" && c.v.color === (await colourOf(page, "text-primary")) && c.v.nums.includes("tabular-nums"), "value is hero-bold text-primary, tabular figures");
  check(c.gap === 8, `label to value 8 (${c.gap})`);

  const full = await card(page, "full").evaluate((el) => {
    const holder = el.querySelector('[data-part="icon"]');
    const h = holder.getBoundingClientRect();
    const dt = el.querySelector("dt").getBoundingClientRect();
    const action = el.querySelector('[data-part="action"]').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const value = el.querySelector('[data-part="value"]').getBoundingClientRect();
    const change = el.querySelector('[data-part="change"]').getBoundingClientRect();
    return { size: [Math.round(h.width), Math.round(h.height)], hidden: holder.getAttribute("aria-hidden"), bulk: holder.querySelector("svg")?.getAttribute("data-variant") ?? holder.querySelector("svg path[opacity]") !== null, icon: Math.round(holder.querySelector("svg").getBoundingClientRect().width), bg: getComputedStyle(holder).backgroundColor, below: Math.round(dt.top - h.bottom), actionEnd: Math.round(r.right - action.right), actionTop: Math.round(action.top - r.top), changeGap: Math.round(change.left - value.right) };
  });
  check(full.size.join() === "48,48" && full.icon === 24 && full.hidden === "true", `featured icon: a 48 round holder with a 24 icon, decorative (${full.size}, ${full.icon})`);
  check(full.bg === (await colourOf(page, "bg-primary-subtle", "backgroundColor")), "the holder is bg-primary-subtle");
  check(full.below === 16, `the icon sits 16 above the label (${full.below})`);
  check(full.actionEnd === 16 && full.actionTop === 16, `the action sits at the top end, 16 in (${full.actionEnd}, ${full.actionTop})`);
  check(full.changeGap === 16, `the change sits 16 after the value (${full.changeGap})`);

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

  const tile = await card(page, "tile").evaluate((el) => {
    const s = getComputedStyle(el);
    const v = el.querySelector('[data-part="value"]');
    return { bg: s.backgroundColor, v: [getComputedStyle(v).fontSize, getComputedStyle(v).fontWeight], extra: el.querySelectorAll('[data-part="icon"],[data-part="change"],[data-part="action"]').length };
  });
  check(tile.bg === (await colourOf(page, scheme === "dark" ? "bg-page" : "bg-subtle", "backgroundColor")), `tile is the subtle fill (${scheme === "dark" ? "bg-page" : "bg-subtle"})`);
  check(tile.v.join() === "16px,700" && tile.extra === 0, "tile value is content-bold; no icon, change or action");
  const banner = await page.locator('[data-case="banner"] [data-rssb="stat-card"]').evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const holder = el.querySelector('[data-part="icon"]');
    const v = el.querySelector('[data-part="value"]');
    const action = el.querySelector('[data-part="action"]').getBoundingClientRect();
    return { variant: el.getAttribute("data-variant"), bg: s.backgroundColor, border: s.borderTopColor, pad: s.paddingTop, holder: getComputedStyle(holder).backgroundColor, label: getComputedStyle(el.querySelector("dt")).color, desc: getComputedStyle(el.querySelector('[data-part="description"]')).color, v: [getComputedStyle(v).fontSize, getComputedStyle(v).fontWeight], actionEnd: Math.round(r.right - action.right), dl: el.querySelector("dt").parentElement.tagName, change: el.querySelectorAll('[data-part="change"]').length };
  });
  check(banner.variant === "banner" && banner.bg === (await colourOf(page, "bg-primary-subtle", "backgroundColor")) && banner.border === (await colourOf(page, "border-selected")), "banner: bg-primary-subtle with a border-selected edge");
  check(banner.pad === "23px" && banner.actionEnd === 24, `banner: 24 from the edge at 1440, the action at the end (${banner.pad}, ${banner.actionEnd})`);
  check(banner.holder === (await colourOf(page, "bg-surface", "backgroundColor")), "banner: the icon holder is bg-surface on the tint");
  const tp = await colourOf(page, "text-primary");
  check(banner.label === tp && banner.desc === tp, "banner: label and description text-primary on the tint");
  check(banner.v.join() === "28px,700" && banner.dl === "DL" && banner.change === 0, "banner: value hero-bold in the dl, no change");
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
  check(b.below && b.pad === "15px", `banner: the action drops under the text on a phone, padding 16 (${b.pad})`);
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
