// Section nav checks (npm run test:components -- --only section-nav). Fixtures: /components/section-nav/fixtures.
// nav landmark (aria-labelledby title / aria-label), links to #id, scroll-spy (aria-current="location"
// follows the scroll; the last section at the very end), press: scroll, focus into the section,
// hash; fill and line looks, counts, horizontal row at 390 (auto), long labels, keyboard, dark,
// reduced motion, console errors, axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/section-nav/fixtures";
section("SOURCE");
await registryUsesPreset("section-nav");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const nav = (page, k) => page.locator(`[data-case="${k}"] nav[data-rssb="section-nav"]`);
const tokenColour = (page, token, prop = "color") =>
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
const currentOf = (page, k) => nav(page, k).evaluate((el) => el.querySelector('[aria-current="location"]')?.getAttribute("href") ?? null);

section("STRUCTURE AND FILL LOOK");
{
  const { ctx, page } = await open(browser, FIX);
  const s = await nav(page, "spy").evaluate((el) => {
    const title = el.querySelector('[data-part="title"]');
    const links = [...el.querySelectorAll('[data-part="item"]')];
    const cs = (n) => getComputedStyle(n);
    return {
      labelledby: el.getAttribute("aria-labelledby"),
      titleId: title?.id,
      title: title?.textContent,
      titleWeight: cs(title).fontWeight,
      hrefs: links.map((a) => a.getAttribute("href")),
      heights: links.map((a) => a.getBoundingClientRect().height),
      gap: links[1].getBoundingClientRect().top - links[0].getBoundingClientRect().bottom,
      radius: cs(links[0]).borderTopLeftRadius,
      cur: { bg: cs(links[0]).backgroundColor, fg: cs(links[0]).color, w: cs(links[0]).fontWeight },
      rest: { bg: cs(links[1]).backgroundColor, fg: cs(links[1]).color, w: cs(links[1]).fontWeight, size: cs(links[1]).fontSize },
      icon0: links[0].querySelector("svg")?.getAttribute("data-variant"),
      icon1: links[1].querySelector("svg")?.getAttribute("data-variant") ?? "linear",
      badge: links[2].querySelector('[data-rssb="badge"], [data-part="count"]')?.textContent,
    };
  });
  check(s.labelledby && s.labelledby === s.titleId && s.title === "Case sections", "the landmark is named by its title", [s.labelledby]);
  check(s.hrefs.join() === "#fx-summary,#fx-member,#fx-medical,#fx-documents,#fx-decision", "links to each section's #id, in page order");
  check(s.heights.every((h) => h >= 36), "rows at least 36 tall", [s.heights.join()]);
  check(s.gap === 4 && s.radius === "8px", "4 apart, radius-md", [s.gap, s.radius]);
  check(s.cur.bg === (await tokenColour(page, "bg-primary-subtle", "backgroundColor")) && s.cur.fg === (await tokenColour(page, "text-link")) && s.cur.w === "700", "current: bg-primary-subtle, text-link, caption-bold", [JSON.stringify(s.cur)]);
  check(s.rest.fg === (await tokenColour(page, "text-secondary")) && s.rest.w === "500" && s.rest.size === "14px" && s.rest.bg === "rgba(0, 0, 0, 0)", "rest: no fill, text-secondary caption-medium", [JSON.stringify(s.rest)]);
  check(s.icon0 === "bold" && s.icon1 === "bulk", "the current section's icon is bold, the others bulk (they name a place, as the side menu)", [s.icon0, s.icon1]);
  check(s.badge === "2", "a count after the label", [s.badge]);
  const names = [await page.getByRole("link", { name: "Medical reports 2", exact: true }).count()];
  check(names[0] >= 1, 'the count is part of the link\'s name ("Medical reports 2")');
  // Hover.
  const second = nav(page, "spy").locator('[data-part="item"]').nth(1);
  await second.hover();
  await page.waitForTimeout(250);
  const hov = await second.evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, fg: getComputedStyle(el).color }));
  check(hov.bg === (await tokenColour(page, "bg-subtle", "backgroundColor")) && hov.fg === (await tokenColour(page, "text-primary")), "hover: bg-subtle, text-primary", [JSON.stringify(hov)]);
  await ctx.close();
}

section("SCROLL-SPY");
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  check((await currentOf(page, "spy")) === "#fx-summary", "at the top: the first section is current");
  await page.evaluate(() => {
    const el = document.getElementById("fx-medical");
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60);
  });
  await page.waitForTimeout(250);
  check((await currentOf(page, "spy")) === "#fx-medical", "scrolling a section past the offset marks it", [await currentOf(page, "spy")]);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(250);
  check((await currentOf(page, "spy")) === "#fx-decision", "at the very end: the last section");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  // Press a link (keyboard): scroll, focus, hash, mark.
  await nav(page, "spy").locator('[data-part="item"]').nth(3).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ top: Math.round(document.getElementById("fx-documents").getBoundingClientRect().top), focus: document.activeElement?.id, hash: location.hash, tabindex: document.getElementById("fx-documents").getAttribute("tabindex") }));
  check(r.top >= 80 && r.top <= 100, "Enter scrolls the section to just under the offset (96)", [r.top]);
  check(r.focus === "fx-documents" && r.tabindex === "-1", "focus moves into the section (tabindex=-1)", [JSON.stringify(r)]);
  check(r.hash === "#fx-documents", "the address's hash follows", [r.hash]);
  check((await currentOf(page, "spy")) === "#fx-documents", "the pressed section is marked at once");
  await ctx.close();
}

section("SMOOTH SCROLL (no reduced motion)");
{
  const { ctx, page } = await open(browser, FIX);
  await nav(page, "spy").locator('[data-part="item"]').nth(2).click();
  await page.waitForTimeout(1200);
  const top = await page.evaluate(() => Math.round(document.getElementById("fx-medical").getBoundingClientRect().top));
  check(top >= 80 && top <= 100, "a click scrolls (smoothly) to the section", [top]);
  check((await currentOf(page, "spy")) === "#fx-medical", "and keeps it marked after the scroll settles");
  await ctx.close();
}

section("LINE LOOK");
{
  const { ctx, page } = await open(browser, FIX);
  const l = await nav(page, "line").evaluate((el) => {
    const ul = el.querySelector("ul");
    const links = [...el.querySelectorAll('[data-part="item"]')];
    const cs = (n) => getComputedStyle(n);
    return { rule: cs(ul).borderInlineStartWidth, ruleColour: cs(ul).borderInlineStartColor, gap: cs(ul).rowGap, bar: getComputedStyle(links[1], "::before").width, barColour: getComputedStyle(links[1], "::before").backgroundColor, barH: getComputedStyle(links[1], "::before").height, linkH: links[1].getBoundingClientRect().height, restBar: getComputedStyle(links[0], "::before").content, fg: cs(links[1]).color, bg: cs(links[1]).backgroundColor, pad: cs(links[1]).paddingInlineStart, icon: !!links[0].querySelector("svg") };
  });
  check(l.rule === "1px" && l.ruleColour === (await tokenColour(page, "border-default", "borderTopColor")), "a 1px border-default rule down the start edge", [JSON.stringify(l)]);
  check(l.bar === "2px" && l.barColour === (await tokenColour(page, "bg-primary", "backgroundColor")) && parseFloat(l.barH) === l.linkH && l.restBar === "none", "current: a 2 wide bg-primary bar the link's height over the rule; the rest none", [JSON.stringify(l)]);
  check(l.fg === (await tokenColour(page, "text-link")) && l.bg === "rgba(0, 0, 0, 0)" && l.pad === "12px", "current text-link, no fill, 12 from the rule");
  check(!l.icon, "line draws no icons");
  await ctx.close();
}

section("HORIZONTAL AND 390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const h = await nav(page, "horizontal").evaluate((el) => {
    const ul = el.querySelector("ul");
    const cur = el.querySelector('[aria-current="location"]');
    return { dir: getComputedStyle(ul).flexDirection, ox: getComputedStyle(ul).overflowX, scrolls: ul.scrollWidth > ul.clientWidth, inView: cur.getBoundingClientRect().left >= ul.getBoundingClientRect().left - 1 && cur.getBoundingClientRect().right <= ul.getBoundingClientRect().right + 1, ws: getComputedStyle(cur).whiteSpace };
  });
  check(h.dir === "row" && h.ox === "auto" && h.scrolls, "horizontal: one row that scrolls sideways", [JSON.stringify(h)]);
  check(h.inView && h.ws === "nowrap", "the current item is scrolled into view; labels stay on one line", [JSON.stringify(h)]);
  const auto = await nav(page, "spy").evaluate((el) => ({ dir: getComputedStyle(el.querySelector("ul")).flexDirection, title: getComputedStyle(el.querySelector('[data-part="title"]')).display }));
  check(auto.dir === "row" && auto.title === "none", "auto below 1024: the row, title hidden (it still names the landmark)", [JSON.stringify(auto)]);
  const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!over, "no page overflow at 390");
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX);
  const auto = await nav(page, "spy").evaluate((el) => getComputedStyle(el.querySelector("ul")).flexDirection);
  check(auto === "column", "auto from 1024: the vertical rail", [auto]);
  const long = await nav(page, "long").evaluate((el) => {
    const a = el.querySelector('[aria-current="location"]');
    return { h: a.getBoundingClientRect().height, over: a.scrollWidth > a.clientWidth + 1 };
  });
  check(long.h > 40 && !long.over, "long labels wrap in the vertical rail, never cut", [JSON.stringify(long)]);
  await ctx.close();
}

section("DARK");
{
  const { ctx, page } = await open(browser, FIX, { colorScheme: "dark" });
  const d = await nav(page, "spy").evaluate((el) => {
    const a = el.querySelector('[aria-current="location"]');
    return { bg: getComputedStyle(a).backgroundColor, fg: getComputedStyle(a).color };
  });
  check(d.bg === (await tokenColour(page, "bg-primary-subtle", "backgroundColor")) && d.fg === (await tokenColour(page, "text-link")), "dark: the same tokens");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/section-nav");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/section-nav");

await browser.close();
done("Section nav");
