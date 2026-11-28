// Password strength checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only password-strength).
//
// 1. Wiring: the Input's aria-describedby names the checklist; rules read "done" / "not done yet".
// 2. Levels: empty, weak, fair, strong from typing; the level prop; bars filled per level; word colours.
// 3. Announcement once typing pauses; hideMeter; light and dark; 390; console errors; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/password-strength/fixtures";
section("SOURCE");
await registryUsesPreset("password-strength");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const state = (page, c) =>
  page.evaluate((c) => {
    const el = document.querySelector(`[data-case="${c}"] [data-rssb="password-strength"]`);
    return {
      level: el.getAttribute("data-level"),
      bars: el.querySelectorAll('[data-part="bar"][data-filled]').length,
      word: el.querySelector('[data-part="level"]')?.textContent,
      met: el.querySelectorAll('[data-part="rule"][data-met]').length,
    };
  }, c);

section("WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const c = document.querySelector('[data-case="main"]');
    const inp = c.querySelector('input[type="password"]');
    const ids = (inp.getAttribute("aria-describedby") ?? "").split(" ");
    const list = c.querySelector("ul");
    return {
      described: ids.includes("main-rules") && !!document.getElementById("main-rules"),
      listName: document.getElementById(list.getAttribute("aria-labelledby"))?.textContent,
      firstRule: list.querySelector("li").textContent,
      bars: c.querySelector('[data-part="meter"] > div').getAttribute("aria-hidden"),
      status: c.querySelector('[role="status"]') !== null,
    };
  });
  check(r.described, "the Input's aria-describedby names the PasswordStrength");
  check(r.listName === "Your password must have:", `the list is named by its line (${r.listName})`);
  check(r.firstRule === "At least 8 characters, not done yet", `a rule reads its state (${r.firstRule})`);
  check(r.bars === "true" && r.status, "bars aria-hidden; a status region for the level");
  await ctx.close();
}

section("LEVELS");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="main"] input[type="password"]');
  let s = await state(page, "main");
  check(s.level === null && s.bars === 0 && s.met === 0, `empty: no level, no bars (${JSON.stringify(s)})`);
  for (const [typed, level, bars, met] of [["umwana", "weak", 1, 0], ["Umwana2026", "fair", 2, 3], ["Umwana#2026", "strong", 3, 4]]) {
    await inp.fill(typed);
    s = await state(page, "main");
    check(s.level === level && s.bars === bars && s.met === met && s.word === level[0].toUpperCase() + level.slice(1), `${typed}: ${level}, ${bars} bars, ${met} rules met (${JSON.stringify(s)})`);
  }
  check((await page.locator('[data-case="main"] li').first().textContent()) === "At least 8 characters, done", "a met rule reads done");
  await page.waitForTimeout(900);
  check((await page.locator('#main-rules [role="status"]').textContent()) === "Password strength: Strong", "the level is announced once typing pauses");
  const lv = await state(page, "level");
  check(lv.level === "fair" && lv.bars === 2 && lv.met === 4, `level prop overrides the meter, checklist still from rules (${JSON.stringify(lv)})`);
  const nm = await page.evaluate(() => {
    const el = document.querySelector('[data-case="no-meter"] [data-rssb="password-strength"]');
    return { meter: el.querySelector('[data-part="meter"]') === null, rules: el.querySelectorAll("li").length };
  });
  check(nm.meter && nm.rules === 1, "hideMeter: checklist only");
  await ctx.close();
}

section("LOOK");
for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const r = await page.evaluate(() => {
    const probe = (t, prop) => {
      const s = document.createElement("span");
      s.style[prop] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[prop];
      s.remove();
      return v;
    };
    const word = (c) => getComputedStyle(document.querySelector(`[data-case="${c}"] [data-part="level"]`)).color;
    const bar = document.querySelector('[data-case="strong"] [data-part="bar"]');
    const fill = bar.firstElementChild;
    const tick = document.querySelector('[data-case="strong"] [data-part="rule"] > span');
    return {
      words: word("weak") === probe("text-error", "color") && word("fair") === probe("text-warning", "color") && word("strong") === probe("text-success", "color"),
      bar: Math.round(bar.getBoundingClientRect().height) === 4 && getComputedStyle(bar).backgroundColor === probe("bg-muted", "backgroundColor") && getComputedStyle(fill).backgroundColor === probe("bg-progress", "backgroundColor"),
      tick: getComputedStyle(tick).color === probe("text-success", "color"),
      icon: Math.round(tick.querySelector("svg").getBoundingClientRect().width),
    };
  });
  check(r.words, `${scheme}: Weak text-error, Fair text-warning, Strong text-success`);
  check(r.bar, `${scheme}: bars 4 tall, bg-progress on bg-muted`);
  check(r.tick && r.icon === 16, `${scheme}: met rule tick 16 in text-success`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "long French rule wraps, no horizontal scroll at 390");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/password-strength");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/password-strength");
await axe(browser, FIX);

await browser.close();
done("Password strength");
