// Pagination checks, run by npm run test:components (or: npm run test:components -- --only pagination).
//
// 0. Source: pagination.tsx styles itself with RSSB preset classes only.
// 1. Landmark: nav named by label around a list; page numbers named "Page n"; current page aria-current, not a link.
// 2. Range: seven slots with ellipses (aria-hidden) near the start, middle and end; few pages show all.
// 3. Sizes: items and Previous / Next 36 (sm) and 40 (md); items at least square.
// 4. Colours: current page bg-primary-subtle / text-link.
// 5. Bounds: Previous disabled on the first page, Next on the last; neither is a link there.
// 6. Buttons: onPageChange pages are buttons; a click moves the page.
// 7. Compact: "Page 3 of 10" between Previous and Next; auto switches below 640; long words fit at 390;
//    Previous, the position and Next stay on one line at 390, in a card footer 312 wide too.
// 8. Summary and page size: "11–20 of 248"; the menu changes the rows per page.
// 9. No console errors; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/pagination";
const FIXTURES = "/components/pagination/fixtures";

section("SOURCE");
await registryUsesPreset("pagination");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const tokenColour = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [token, prop],
  );

{
  const { ctx, page } = await open(browser, FIXTURES);
  section("LANDMARK AND NAMES");
  const nav = page.getByRole("navigation", { name: "Fixture md full" });
  check((await nav.count()) === 1, "a nav named by label");
  check((await nav.getByRole("link", { name: "Page 4" }).count()) === 1, 'page numbers are links named "Page 4"');
  const cur = nav.locator('[aria-current="page"]');
  check((await cur.count()) === 1 && (await cur.evaluate((el) => el.tagName)) === "SPAN", "the current page has aria-current and is not a link");
  check((await cur.locator('[aria-hidden="true"]').textContent()).trim() === "5", "the current page shows its number");
  const curBg = await cur.evaluate((el) => getComputedStyle(el).backgroundColor);
  const curFg = await cur.evaluate((el) => getComputedStyle(el).color);
  check(curBg === (await tokenColour(page, "bg-primary-subtle", "backgroundColor")) && curFg === (await tokenColour(page, "text-link")), "current page: bg-primary-subtle, text-link");

  section("RANGE");
  const slots = (name) =>
    page.getByRole("navigation", { name }).locator('[data-layout="full"] li li').evaluateAll((lis) => lis.map((li) => (li.querySelector('[data-part="ellipsis"]') ? "…" : li.querySelector('[data-part="page"] [aria-hidden="true"]').textContent.trim())));
  check((await slots("Fixture md full")).join(" ") === "1 … 4 5 6 … 20", `middle: ${(await slots("Fixture md full")).join(" ")}`);
  check((await slots("Fixture first")).join(" ") === "1 2 3 4 5 … 10", `start: ${(await slots("Fixture first")).join(" ")}`);
  check((await slots("Fixture last")).join(" ") === "1 … 6 7 8 9 10", `end: ${(await slots("Fixture last")).join(" ")}`);
  check((await slots("Fixture few")).join(" ") === "1 2 3 4", `few pages: ${(await slots("Fixture few")).join(" ")}`);
  check((await page.locator('[data-part="ellipsis"]').evaluateAll((els) => els.every((e) => e.getAttribute("aria-hidden") === "true"))), "every ellipsis is aria-hidden");

  section("SIZES");
  for (const [size, h] of [
    ["sm", 36],
    ["md", 40],
  ]) {
    const r = await page.locator(`[data-case="${size}-full"]`).evaluate((root) => {
      const item = root.querySelector('a[data-part="page"]').getBoundingClientRect();
      const prev = root.querySelector('[data-layout="full"] [data-part="previous"]').getBoundingClientRect();
      return { w: item.width, h: item.height, p: prev.height };
    });
    check(Math.round(r.h) === h && r.w >= h - 0.5 && Math.round(r.p) === h, `${size}: items ${Math.round(r.w)}x${Math.round(r.h)}, Previous ${Math.round(r.p)} tall`);
  }

  section("BOUNDS");
  const first = page.getByRole("navigation", { name: "Fixture first" }).locator('[data-layout="full"]');
  check((await first.locator('[data-part="previous"]').evaluate((el) => el.tagName === "BUTTON" && el.disabled)), "first page: Previous is a disabled button");
  check((await first.locator('[data-part="next"]').evaluate((el) => el.tagName === "A" && el.getAttribute("rel") === "next")), "first page: Next is a link");
  const last = page.getByRole("navigation", { name: "Fixture last" }).locator('[data-layout="full"]');
  check((await last.locator('[data-part="next"]').evaluate((el) => el.tagName === "BUTTON" && el.disabled)), "last page: Next is a disabled button");
  const single = page.getByRole("navigation", { name: "Fixture single" }).locator('[data-layout="full"]');
  check((await single.locator("button:disabled").count()) === 2, "one page: both disabled");

  section("BUTTONS");
  const btns = page.getByRole("navigation", { name: "Fixture buttons" });
  await btns.getByRole("button", { name: "Page 2" }).click();
  check((await page.locator('[data-case="buttons"] [data-part="clicked"]').innerText()) === "2", "a page button moves the page");
  await btns.locator('[data-layout="full"] [data-part="next"]').focus();
  await page.keyboard.press("Enter");
  check((await page.locator('[data-case="buttons"] [data-part="clicked"]').innerText()) === "3", "Enter on Next moves on");

  section("COMPACT");
  const compact = page.getByRole("navigation", { name: "Fixture md compact" });
  check((await compact.locator('[data-part="position"]').innerText()) === "Page 5 of 20", "compact: Page 5 of 20");
  check((await compact.locator('[data-layout="full"]').isHidden()), "compact: no numbers");

  section("SUMMARY AND PAGE SIZE");
  check((await page.locator('[data-case="summary"] [data-rssb="pagination-summary"]').innerText()) === "11–20 of 248", "summary: 11–20 of 248");
  check((await page.locator('[data-case="summary-empty"] [data-rssb="pagination-summary"]').innerText()) === "0 of 0", "summary with no rows: 0 of 0");
  const trigger = page.getByRole("button", { name: "Rows per page 10" });
  check((await trigger.count()) === 1, 'the page-size Button is named "Rows per page 10"');
  await trigger.click();
  await page.getByRole("menuitemradio", { name: "25" }).click();
  check((await page.locator('[data-case="summary"] [data-rssb="pagination-summary"]').innerText()) === "26–50 of 248", "choosing 25 changes the summary");
  await ctx.close();
}

section("PHONES (390)");
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const auto = page.getByRole("navigation", { name: "Fixture auto" });
  check((await auto.locator('[data-layout="compact"]').isVisible()) && (await auto.locator('[data-layout="full"]').isHidden()), "auto: compact below 640");
  const fits = await page.evaluate(() =>
    ["auto", "long-words", "sm-compact", "md-compact"].map((c) => {
      const nav = document.querySelector(`[data-case="${c}"] nav`);
      return [c, nav.scrollWidth <= nav.clientWidth + 1 && nav.getBoundingClientRect().right <= window.innerWidth];
    }),
  );
  for (const [c, ok] of fits) check(ok, `${c}: fits at 390 (long Kinyarwanda words included)`);
  // Previous, the position and Next share one line at 390, in a card's footer too (312 wide).
  for (const c of ["auto", "md-compact", "sm-compact", "in-card"]) {
    const row = await page.evaluate((c) => {
      const items = [...document.querySelectorAll(`[data-case="${c}"] [data-layout="compact"] > li`)].map((li) => li.getBoundingClientRect());
      const position = document.querySelector(`[data-case="${c}"] [data-part="position"]`);
      const lines = Math.round(position.getBoundingClientRect().height / parseFloat(getComputedStyle(position).lineHeight));
      return { tops: items.map((r) => Math.round(r.top + r.height / 2)), lines };
    }, c);
    check(new Set(row.tops).size === 1 && row.lines === 1, `${c}: Previous, "Page … of …" and Next on one line at 390 (centres ${row.tops.join(", ")}; position ${row.lines} line)`);
  }
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 1024 });
  const auto = page.getByRole("navigation", { name: "Fixture auto" });
  check((await auto.locator('[data-layout="full"]').isVisible()), "auto: numbers from 640 up");
  await ctx.close();
}

const d5Colour = (page, token, prop = "color") =>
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

section("LOAD MORE (PaginationLoadMore)");
{
  const { ctx, page } = await open(browser, FIXTURES);
  const cell = page.locator('[data-case="load-more"] [data-rssb="pagination-load-more"]');
  const m = await cell.evaluate((el) => {
    const p = el.querySelector('[data-part="count"]');
    const b = el.querySelector("button");
    return { live: p.getAttribute("aria-live"), text: p.textContent, colour: getComputedStyle(p).color, size: getComputedStyle(p).fontSize, btn: b?.textContent, h: b?.getBoundingClientRect().height, gap: b.getBoundingClientRect().top - p.getBoundingClientRect().bottom, centred: Math.abs((b.getBoundingClientRect().left + b.getBoundingClientRect().right) / 2 - (el.getBoundingClientRect().left + el.getBoundingClientRect().right) / 2) < 1 };
  });
  check(m.live === "polite" && m.text === "Showing 20 of 45", '"Showing 20 of 45" in a polite live region', [JSON.stringify(m)]);
  check(m.colour === (await d5Colour(page, "text-secondary")) && m.size === "14px", "caption-regular text-secondary");
  check(m.btn === "Load more" && m.h === 40 && m.gap === 12 && m.centred, "a 40 Load more Button, 12 under the count, centred", [JSON.stringify(m)]);
  const btn = cell.locator("button");
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  const busy = await btn.evaluate((el) => ({ busy: el.getAttribute("aria-busy") ?? el.getAttribute("data-loading"), focus: document.activeElement === el }));
  check(busy.busy !== null && busy.focus, "while loading the Button is busy and keeps focus", [JSON.stringify(busy)]);
  await page.waitForTimeout(600);
  check((await cell.locator('[data-part="count"]').textContent()) === "Showing 40 of 45", "after loading the count updates");
  await btn.click();
  await page.waitForTimeout(700);
  const done2 = await cell.evaluate((el) => ({ text: el.querySelector('[data-part="count"]').textContent, btn: el.querySelectorAll("button").length }));
  check(done2.text === "Showing all 45" && done2.btn === 0, 'once everything is shown the Button goes: "Showing all 45"', [JSON.stringify(done2)]);
  const sm = await page.locator('[data-case="load-more-sm"] button').evaluate((el) => el.getBoundingClientRect().height);
  check(sm === 36, 'size="sm": a 36 Button', [sm]);
  const all = await page.locator('[data-case="load-more-done"]').evaluate((el) => ({ text: el.textContent, btn: el.querySelectorAll("button").length }));
  check(all.text === "Showing all 248" && all.btn === 0, "all shown from the start: no Button", [JSON.stringify(all)]);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIXTURES);

await browser.close();
done("Pagination");
