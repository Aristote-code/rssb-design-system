// Notification center checks, run by npm run test:components (or: npm run test:components -- --only notification-center).
// Fixtures: /components/notification-center/fixtures. Covers: the bell (TopBarNotifications) named
// with the unread count, aria-haspopup="dialog", aria-expanded, the dot only with unread ones; the
// panel (a non-modal dialog named by its title, bg-raised, border-default, radius-lg, 400 wide);
// focus on the chosen tab when it opens; All / Unread (count) / Mentions tabs filter; day headings;
// rows (Avatar or FeaturedIcon 32, caption-bold title link, label-sm time, caption body, unread dot
// read as "Unread" in the link name); opening a row calls back and closes; Mark all as read clears
// the dots and the count, keeps focus on the tab and announces it; Escape returns focus to the
// bell; Tab past the last link closes and moves on; empty states with the illustration; light and
// dark; at 390 a bottom sheet (modal dialog) with no horizontal overflow; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/notification-center/fixtures";
section("SOURCE");
await registryUsesPreset("notification-center");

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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const active = (page) => page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), role: document.activeElement?.getAttribute("role"), label: document.activeElement?.getAttribute("aria-label") }));

section("BELL AND PANEL (1440)");
{
  const { ctx, page } = await open(browser, FIX);
  const bell = page.locator('[data-case="full"] [data-part="top-bar-notifications"] button');
  const b = await bell.evaluate((el) => ({ name: el.getAttribute("aria-label"), popup: el.getAttribute("aria-haspopup"), expanded: el.getAttribute("aria-expanded"), dot: !!el.parentElement.querySelector('[data-part="dot"]') }));
  check(b.name === "Notifications, 2 new" && b.popup === "dialog" && b.expanded === "false" && b.dot, `bell: "Notifications, 2 new", aria-haspopup=dialog, aria-expanded=false, a dot (${JSON.stringify(b)})`);
  const emptyBell = await page.locator('[data-case="empty"] [data-part="top-bar-notifications"]').evaluate((el) => ({ name: el.querySelector("button").getAttribute("aria-label"), dot: !!el.querySelector('[data-part="dot"]') }));
  check(emptyBell.name === "Empty notifications" && !emptyBell.dot, `no unread: no dot, no count in the name (${JSON.stringify(emptyBell)})`);

  await bell.click();
  const panel = page.locator('[data-rssb="notification-center"][data-layout="popover"]');
  await panel.waitFor();
  check((await bell.getAttribute("aria-expanded")) === "true", "aria-expanded=true while open");
  const p = await panel.evaluate((el) => {
    const s = getComputedStyle(el);
    const title = document.getElementById(el.getAttribute("aria-labelledby"));
    return { role: el.getAttribute("role"), modal: el.getAttribute("aria-modal"), title: title?.textContent, titleTag: title?.tagName, bg: s.backgroundColor, border: `${s.borderTopWidth} ${s.borderTopColor}`, radius: s.borderTopLeftRadius, width: Math.round(el.getBoundingClientRect().width), shadow: s.boxShadow !== "none" };
  });
  check(p.role === "dialog" && p.modal !== "true" && p.title === "Notifications" && p.titleTag === "H2", `a non-modal dialog named by its h2 title (${JSON.stringify(p)})`);
  check(p.bg === (await colourOf(page, "bg-raised", "backgroundColor")) && p.shadow && p.border === `1px ${await colourOf(page, "border-default", "borderTopColor")}` && p.radius === "12px", "bg-raised, shadow-float, 1px border-default, radius-lg");
  check(p.width === 400, `400 wide (drawer-sm-width) (${p.width})`);
  const f = await active(page);
  check(f.role === "tab" && f.text === "All", `opening focuses the chosen tab (${JSON.stringify(f)})`);

  const tabs = await panel.locator('[role="tab"]').evaluateAll((els) => els.map((e) => e.textContent.trim()));
  check(tabs.join("|") === "All|Unread, 2 new2|Mentions", `tabs All, Unread with its count, Mentions (${tabs})`);
  const unreadTab = await panel.locator('[role="tab"]').nth(1).evaluate((e) => e.querySelector('[data-rssb="badge"]')?.textContent);
  check(unreadTab === "2", "the Unread count is a Badge");

  const groups = await panel.locator('[role="tabpanel"]:not([hidden]) [data-part="group"] h3').evaluateAll((els) => els.map((e) => [e.textContent, getComputedStyle(e).fontSize, getComputedStyle(e).color]));
  const muted = await colourOf(page, "text-muted");
  check(groups.map((g) => g[0]).join("|") === "Today|Yesterday|25 November" && groups.every((g) => g[1] === "12px" && g[2] === muted), `day headings h3 label-sm text-muted (${groups.map((g) => g[0])})`);

  const rows = await panel.locator('[role="tabpanel"]:not([hidden]) [data-part="item"]').evaluateAll((els) =>
    els.map((li) => {
      const t = li.querySelector('[data-part="title"]');
      const ind = li.firstElementChild;
      return {
        indicator: ind.dataset.rssb,
        indW: Math.round(ind.getBoundingClientRect().width),
        tag: t.tagName,
        name: t.textContent,
        size: getComputedStyle(t).fontSize,
        weight: getComputedStyle(t).fontWeight,
        color: getComputedStyle(t).color,
        time: li.querySelector("time")?.getAttribute("datetime"),
        timeSize: getComputedStyle(li.querySelector("time")).fontSize,
        body: li.querySelector('[data-part="body"]') && getComputedStyle(li.querySelector('[data-part="body"]')).color,
        dot: !!li.querySelector('[data-part="dot"]'),
        dotBg: li.querySelector('[data-part="dot"]') && getComputedStyle(li.querySelector('[data-part="dot"]')).backgroundColor,
        pad: `${getComputedStyle(li).paddingTop} ${getComputedStyle(li).paddingLeft}`,
      };
    }),
  );
  check(rows.length === 4, `4 rows under All (${rows.length})`);
  check(rows[0].indicator === "featured-icon" && rows[1].indicator === "avatar" && rows.every((r) => r.indW === 32), `FeaturedIcon or Avatar at 32 (${rows.map((r) => `${r.indicator} ${r.indW}`)})`);
  check(rows.every((r) => r.tag === "A" && r.size === "14px" && r.weight === "700"), "each title is a caption-bold link");
  check(rows[0].color === (await colourOf(page, "text-primary")) && rows[0].body === (await colourOf(page, "text-secondary")), "title text-primary, body text-secondary");
  check(rows[0].time === "2026-11-28T08:40" && rows[0].timeSize === "12px", "time is a <time dateTime> in label-sm");
  check(rows[0].name.endsWith(", Unread") && !rows[2].name.includes("Unread"), `"Unread" is in the link's name only on unread rows (${rows[0].name})`);
  check(rows[0].dot && rows[1].dot && !rows[2].dot && rows[0].dotBg === (await colourOf(page, "bg-primary", "backgroundColor")), "a bg-primary dot on unread rows only");
  check(rows.every((r) => r.pad === "12px 16px"), `rows 12 by 16 padding (${rows[0].pad})`);

  // Row hover.
  const row = panel.locator('[role="tabpanel"]:not([hidden]) [data-part="item"]').nth(2);
  await row.hover();
  await wait(200);
  // Under load the 200 ms can land mid-transition (duration-fast): let the colour transition finish first.
  await row.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  check((await row.evaluate((e) => getComputedStyle(e).backgroundColor)) === (await colourOf(page, "bg-subtle", "backgroundColor")), "a row turns bg-subtle under the pointer");

  // Tabs filter.
  await page.keyboard.press("ArrowRight");
  const unreadRows = await panel.locator('[role="tabpanel"]:not([hidden]) [data-part="item"]').count();
  check(unreadRows === 2, `ArrowRight chooses Unread: 2 rows (${unreadRows})`);
  await page.keyboard.press("ArrowRight");
  const mentionRows = await panel.locator('[role="tabpanel"]:not([hidden]) [data-part="item"]').count();
  check(mentionRows === 1, `Mentions: 1 row (${mentionRows})`);
  await page.keyboard.press("Home");

  // Mark all as read.
  const markAll = panel.locator('[data-part="mark-all"]');
  check((await markAll.count()) === 1, "Mark all as read shows while any is unread");
  await markAll.click();
  await wait(150);
  const after = await bell.evaluate((el) => ({ name: el.getAttribute("aria-label"), dot: !!el.parentElement.querySelector('[data-part="dot"]') }));
  check(after.name === "Notifications" && !after.dot, `after Mark all as read: no count, no dot on the bell (${JSON.stringify(after)})`);
  check((await panel.locator('[data-part="dot"]').count()) === 0 && (await markAll.count()) === 0, "no dots left; the button is gone");
  const fa = await active(page);
  check(fa.role === "tab", `focus moved to the chosen tab, not the page (${JSON.stringify(fa)})`);
  const status = await panel.locator('[role="status"]').textContent();
  check(status === "All notifications marked as read", `announced (${status})`);

  // Escape returns to the bell.
  await page.keyboard.press("Escape");
  await wait(150);
  check((await panel.count()) === 0, "Escape closes it");
  const fb = await active(page);
  check(fb.label === "Notifications", `focus back on the bell (${JSON.stringify(fb)})`);
  await ctx.close();
}

section("OPEN A NOTIFICATION, TAB OUT");
{
  const { ctx, page } = await open(browser, FIX);
  const bell = page.locator('[data-case="full"] [data-part="top-bar-notifications"] button');
  await bell.click();
  const panel = page.locator('[data-rssb="notification-center"][data-layout="popover"]');
  await panel.waitFor();
  await panel.locator('[data-part="title"]').first().click();
  await wait(150);
  check((await page.locator('[data-part="selected"]').textContent()) === "a", "opening a notification calls onItemSelect with it");
  check((await panel.count()) === 0, "and closes the panel");
  check((await bell.getAttribute("aria-label")) === "Notifications, 1 new", "the product marked it read: the count drops");
  // Tab out past the last link.
  await bell.click();
  await panel.waitFor();
  for (let i = 0; i < 12; i++) {
    const a = await active(page);
    if (a.text === "View all notifications") break;
    await page.keyboard.press("Tab");
  }
  check((await active(page)).text === "View all notifications", "Tab reaches View all notifications last");
  await page.keyboard.press("Tab");
  await wait(150);
  check((await panel.count()) === 0, "Tab past the last link closes the panel");
  check((await active(page)).text === "After", "and moves on to the control after the bell");
  await ctx.close();
}

section("EMPTY AND ALL READ");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="empty"] button').click();
  let panel = page.locator('[data-rssb="notification-center"][data-layout="popover"]');
  await panel.waitFor();
  const e = await panel.evaluate((el) => ({
    empty: !!el.querySelector('[role="tabpanel"]:not([hidden]) [data-rssb="empty-state"]'),
    art: !!el.querySelector('[role="tabpanel"]:not([hidden]) [data-illustration="no-notifications"], [role="tabpanel"]:not([hidden]) [data-rssb="empty-state"] [data-name="no-notifications"]'),
    title: el.querySelector('[role="tabpanel"]:not([hidden]) h3')?.textContent,
    markAll: !!el.querySelector('[data-part="mark-all"]'),
    tabs: [...el.querySelectorAll('[role="tab"]')].map((t) => t.textContent.trim()).join("|"),
  }));
  check(e.empty && e.title === "No notifications yet", `empty: EmptyState "No notifications yet" (${JSON.stringify(e)})`);
  check(!e.markAll && e.tabs === "All|Unread", "no Mark all as read; Unread has no count; no Mentions tab");
  const art = await panel.locator('[role="tabpanel"]:not([hidden]) [data-rssb="empty-state"]').evaluate((el) => el.innerHTML.includes("no-notifications"));
  check(art, "the empty state shows the no-notifications illustration");
  await page.keyboard.press("Escape");
  await page.locator('[data-case="all-read"] button').click();
  panel = page.locator('[data-rssb="notification-center"][data-layout="popover"]');
  await panel.waitFor();
  const r = await panel.evaluate((el) => ({ selected: el.querySelector('[role="tab"][aria-selected="true"]')?.textContent, title: el.querySelector('[role="tabpanel"]:not([hidden]) h3')?.textContent }));
  check(r.selected === "Unread" && r.title === "No unread notifications", `defaultTab unread, all read: "No unread notifications" (${JSON.stringify(r)})`);
  await ctx.close();
}

section("DARK");
{
  const { ctx, page } = await open(browser, FIX, { colorScheme: "dark" });
  await page.locator('[data-case="full"] [data-part="top-bar-notifications"] button').click();
  const panel = page.locator('[data-rssb="notification-center"][data-layout="popover"]');
  await panel.waitFor();
  const d = await panel.evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, title: getComputedStyle(el.querySelector('[data-part="title"]')).color }));
  check(d.bg === (await colourOf(page, "bg-raised", "backgroundColor")) && d.title === (await colourOf(page, "text-primary")), `dark: bg-raised, text-primary (${JSON.stringify(d)})`);
  await ctx.close();
}

section("390: BOTTOM SHEET");
{
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 800 });
  const bell = page.locator('[data-case="full"] [data-part="top-bar-notifications"] button');
  await bell.click();
  const sheet = page.locator('[data-rssb="drawer"][data-layout="sheet"]');
  await sheet.waitFor();
  await wait(300);
  const s = await sheet.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { modal: el.getAttribute("aria-modal"), name: document.getElementById(el.getAttribute("aria-labelledby"))?.textContent, width: Math.round(r.width), bottom: Math.round(r.bottom), vh: window.innerHeight, rows: el.querySelectorAll('[role="tabpanel"]:not([hidden]) [data-part="item"]').length, markAll: !!el.querySelector('[data-part="mark-all"]') };
  });
  check(s.modal === "true" && s.name === "Notifications", `a modal bottom sheet named Notifications (${JSON.stringify(s)})`);
  check(s.width === 390 && s.bottom === s.vh, `full width, docked to the bottom (${s.width}, ${s.bottom}/${s.vh})`);
  check(s.rows === 4 && s.markAll, "the same list and Mark all as read");
  check((await page.locator('[data-rssb="notification-center"][data-layout="popover"]').count()) === 0, "no popover at 390");
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow (${over})`);
  await page.keyboard.press("Escape");
  await wait(200);
  check((await sheet.count()) === 0 && (await active(page)).label === "Notifications, 2 new", "Escape closes the sheet and focus goes back to the bell");
  await ctx.close();
  const p2 = await open(browser, "/components/notification-center", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("QUOTE AND ACTION");
{
  const { ctx, page } = await open(browser, "/components/notification-center");
  const ex = page.locator('[data-example="mentions"]');
  await ex.scrollIntoViewIfNeeded();
  await ex.locator("button[aria-haspopup='dialog']").first().click();
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const q = document.querySelector('[data-part="quote"]');
    const a = document.querySelector('[data-part="action"]');
    return { quote: q?.tagName, quoteText: q?.textContent, action: a?.textContent, href: a?.getAttribute("href"), above: a ? getComputedStyle(a).position : null };
  });
  check(r.quote === "BLOCKQUOTE" && /invoice total/.test(r.quoteText ?? "") && /View claim/.test(r.action ?? "") && r.above === "relative", `a quoted message in its box, and one action link of its own (${JSON.stringify(r)})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/notification-center");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/notification-center");
await axe(browser, FIX);

await browser.close();
done("Notification center");
