// Top bar checks, run by npm run test:components.
// Anatomy and sizes (64 tall, controls 40, chip 48), the search trigger (click, ⌘K / Ctrl K, phone
// layout), the language menu (APG menu button, radio items with lang), notifications in the name,
// the Menu button opening the Side navigation drawer, the breadcrumb at the start (search and actions
// at the end; below 1024 its short form, one back link, on its own row), long Kinyarwanda title at 390, console, axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("top-bar");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIXTURES = "/components/top-bar/fixtures";

const token = (page, prop, t) =>
  page.evaluate(
    ([p, v]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${v})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [prop, t],
  );

// ---- 1. Anatomy ----------------------------------------------------------------------------------
for (const scheme of ["light", "dark"]) {
  section(`ANATOMY (${scheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme: scheme });
  const m = await page.evaluate(() => {
    const bar = document.querySelector('[data-testid="bar"]');
    const s = getComputedStyle(bar);
    const h1 = bar.querySelector("h1");
    const hs = getComputedStyle(h1);
    const actions = [...bar.querySelector('[data-part="actions"]').children].map((c) => Math.round(c.getBoundingClientRect().height));
    return {
      tag: bar.tagName,
      h: bar.getBoundingClientRect().height,
      bg: s.backgroundColor,
      line: [s.borderBottomWidth, s.borderBottomColor, s.borderTopWidth],
      pad: [s.paddingLeft, s.paddingRight],
      title: [h1.textContent, parseFloat(hs.fontSize), parseFloat(hs.lineHeight), hs.fontWeight],
      actions,
      menuButton: bar.querySelector('[data-part="side-navigation-trigger"]') !== null,
    };
  });
  const surface = await token(page, "backgroundColor", "bg-surface");
  const borderDefault = await token(page, "borderBottomColor", "border-default");
  check(m.tag === "HEADER", `a <header> (${m.tag})`);
  check(m.h === 65, `64 tall plus the 1px line: space-8 + 48 chip + space-8 (${m.h})`);
  check(m.bg === surface && m.line[0] === "1px" && m.line[1] === borderDefault && m.line[2] === "0px", `bg-surface with a border-default line under it only (${m.bg} ${m.line})`);
  check(m.pad.join() === "32px,32px", `space-32 across from 1024 (${m.pad})`);
  check(m.title.join() === "Declarations,18,24,500", `title is the <h1> in highlight-medium (${m.title})`);
  check(m.actions.join() === "40,40,48", `language 40, notifications 40, User chip 48 (${m.actions})`);
  check(!m.menuButton, "no Menu button outside a SideNavigationProvider");
  await ctx.close();
}

// ---- 2. Search trigger ---------------------------------------------------------------------------
section("SEARCH");
{
  const { ctx, page } = await open(browser, FIXTURES);
  const search = page.locator('[data-testid="search"]');
  const m = await search.evaluate((n) => {
    const s = getComputedStyle(n);
    return [n.tagName, n.getAttribute("type"), n.getBoundingClientRect().height, s.borderTopWidth, n.getAttribute("aria-keyshortcuts"), n.querySelector('[data-part="shortcut"]').getAttribute("aria-hidden")];
  });
  check(m[0] === "BUTTON" && m[1] === "button", `a <button type="button"> (${m[0]} ${m[1]})`);
  check(m[2] === 40 && m[3] === "1px", `40 tall, a 1px edge box (${m[2]} ${m[3]})`);
  const tok = (t, p) => page.evaluate(([t, p]) => { const e = document.createElement("span"); e.style[p] = `var(--rssb-${t})`; document.body.append(e); const c = getComputedStyle(e)[p]; e.remove(); return c; }, [t, p]);
  const look = () => search.evaluate((n) => { const s = getComputedStyle(n); return [s.backgroundColor, s.borderTopColor, s.boxShadow]; });
  const rest = await look();
  check(rest[0] === (await tok("bg-subtle", "backgroundColor")) && rest[1] === "rgba(0, 0, 0, 0)" && rest[2] === "none", `rest: a quiet field, bg-subtle, no edge, no shadow (${rest.join(" ")})`);
  await search.hover();
  await page.waitForTimeout(250);
  const hov = await look();
  check(hov[1] === (await tok("border-primary", "borderTopColor")), `hover: the border-primary edge (${hov[1]})`);
  await page.mouse.move(0, 0);
  check(m[4] === "Meta+K Control+K" && m[5] === "true", `aria-keyshortcuts, hint hidden from screen readers (${m[4]} ${m[5]})`);
  check((await page.getByRole("button", { name: "Search by case ID" }).count()) === 1, "named by its words");
  await search.click();
  await page.keyboard.press("Control+k");
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("Meta+k");
  check((await page.locator('[data-testid="search-count"]').textContent()) === "3", "click, Ctrl K and ⌘K each open the search");
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const m = await page.locator('[data-testid="search"]').evaluate((n) => [n.getBoundingClientRect().width, n.getBoundingClientRect().height, getComputedStyle(n.querySelector('[data-part="placeholder"]')).display]);
  check(m[0] === 40 && m[1] === 40 && m[2] === "none", `below 640: a 40 icon button, words hidden (aria-label keeps the name) (${m})`);
  check((await page.getByRole("button", { name: "Search by case ID" }).count()) === 1, "below 640: same name");
  await ctx.close();
}

// ---- 3. Language ---------------------------------------------------------------------------------
section("LANGUAGE");
{
  const { ctx, page } = await open(browser, FIXTURES);
  const btn = page.getByRole("button", { name: "Language: English" });
  check((await btn.count()) === 1, 'named "Language: English"');
  check((await btn.getAttribute("aria-haspopup")) === "menu", "a menu button");
  await btn.focus();
  await page.keyboard.press("Enter");
  const items = page.getByRole("menuitemradio");
  await items.first().waitFor();
  const langs = await items.evaluateAll((els) => els.map((e) => `${e.textContent.trim()}:${e.getAttribute("lang")}:${e.getAttribute("aria-checked")}`));
  check(langs.join() === "Kinyarwanda:rw:false,English:en:true,Français:fr:false", `three languages in their own language, English checked (${langs})`);
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  check((await page.locator('[data-testid="language-value"]').textContent()) === "rw", "choosing Kinyarwanda calls onValueChange");
  check((await page.getByRole("button", { name: "Language: Kinyarwanda" }).count()) === 1, "the button shows the new language");
  await ctx.close();
}

// ---- 4. Notifications ----------------------------------------------------------------------------
section("NOTIFICATIONS");
{
  const { ctx, page } = await open(browser, FIXTURES);
  check((await page.getByRole("button", { name: "Notifications, 3 new" }).count()) === 1, 'unread: "Notifications, 3 new"');
  check((await page.getByRole("button", { name: "Notifications", exact: true }).count()) === 1, 'none unread: "Notifications"');
  const dots = await page.evaluate(() => [...document.querySelectorAll('[data-part="top-bar-notifications"]')].map((n) => n.querySelector('[data-part="dot"]') !== null));
  check(dots[0] === true && dots[1] === false, `dot only with unread ones (${dots})`);
  const error = await token(page, "backgroundColor", "bg-error");
  const dot = await page.locator('[data-part="dot"]').first().evaluate((n) => [getComputedStyle(n).backgroundColor, n.getBoundingClientRect().width]);
  check(dot[0] === error && dot[1] === 8, `dot bg-error, 8 across (${dot})`);
  await ctx.close();
}

// ---- 5. Menu button and drawer -------------------------------------------------------------------
section("MENU BUTTON");
for (const width of [1440, 390]) {
  const { ctx, page } = await open(browser, FIXTURES, { width });
  const menu = page.locator('[data-testid="menu-bar"] [data-part="side-navigation-trigger"]');
  check((await menu.textContent())?.trim() === "Menu" && (await menu.getAttribute("aria-expanded")) === "false", `${width}: Menu button with its word, collapsed`);
  await menu.click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await dialog.waitFor();
  check((await dialog.getByRole("link", { name: "Dependants" }).getAttribute("aria-current")) === "page", `${width}: it opens the Side navigation drawer`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check(await menu.evaluate((n) => n === document.activeElement), `${width}: focus returns to the Menu button`);
  await ctx.close();
}

// ---- 5b. Where you are: the breadcrumb at the start, the search and the actions at the end ---------
section("BREADCRUMBS");
for (const width of [1280, 768]) {
  const { ctx, page } = await open(browser, FIXTURES, { width });
  const m = await page.evaluate(() => {
    const bar = document.querySelector('[data-testid="where-bar"]');
    const b = bar.getBoundingClientRect();
    const s = getComputedStyle(bar);
    const crumbs = bar.querySelector('[data-rssb="breadcrumbs"]');
    const cr = crumbs.getBoundingClientRect();
    const search = bar.querySelector('[data-testid="where-search"]').getBoundingClientRect();
    const chip = bar.querySelector('[data-testid="where-chip"]').getBoundingClientRect();
    return {
      shown: crumbs.getClientRects().length > 0,
      start: Math.round(cr.left - b.left - parseFloat(s.paddingLeft)),
      centre: Math.abs(cr.top + cr.height / 2 - (chip.top + chip.height / 2)) <= 1,
      order: cr.right <= search.left && search.right <= chip.left,
      chipEnd: Math.round(b.right - parseFloat(s.paddingRight) - chip.right),
      current: crumbs.querySelector('[aria-current="page"]')?.textContent,
      trail: getComputedStyle(crumbs.querySelector('[data-part="trail"]')).display !== "none",
      back: (() => { const a = crumbs.querySelector('[data-part="back"] a'); return a && a.getClientRects().length ? { text: a.textContent, href: a.getAttribute("href"), own: Math.round(a.getBoundingClientRect().top) > Math.round(chip.bottom) } : null; })(),
      headings: bar.querySelectorAll("h1, h2").length,
    };
  });
  if (width === 1280) {
    check(m.shown && m.start === 0 && m.centre, `1280: the breadcrumb starts the bar, centred on the chip (${JSON.stringify(m)})`);
    check(m.order && m.chipEnd === 0, `1280: then the search, the notifications and the chip at the end (${JSON.stringify(m)})`);
    check(m.current === "PA-2026-1042" && m.headings === 0, `the record is the current page; the trail is not a heading (${JSON.stringify(m)})`);
  } else check(m.shown && !m.trail && m.back?.text === "Applications" && m.back.href === "#queue" && m.back.own, `below 1024 the trail takes its short form: one back link to the parent, on its own row under the controls (${JSON.stringify(m)})`);
  await ctx.close();
}

// ---- 6. Long title at 390 ------------------------------------------------------------------------
section("PHONE (390)");
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const m = await page.evaluate(() => {
    const bar = document.querySelector('[data-testid="long-bar"]');
    const h1 = bar.querySelector("h1");
    const s = getComputedStyle(bar);
    return [h1.getBoundingClientRect().height > 24, h1.scrollWidth <= h1.clientWidth, s.paddingLeft, document.documentElement.scrollWidth];
  });
  check(m[0] && m[1], `long Kinyarwanda title wraps, nothing cut (${m})`);
  check(m[2] === "16px", `space-16 across below 1024 (${m[2]})`);
  check(m[3] <= 390, `no horizontal scroll at 390 (${m[3]})`);
  const lang = await page.getByRole("button", { name: "Language: EN" }).count();
  check(lang === 1, "below 640 the language button shows its short form");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/top-bar");
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, "/components/top-bar");
await axe(browser, FIXTURES);

await browser.close();
done("Top bar");
