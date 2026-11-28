// Hover card checks, run by npm run test:components (or: npm run test:components -- --only hover-card).
// Fixtures: /components/hover-card/fixtures. Covers: the trigger stays a plain link (no role, no
// aria-expanded); pointer rest opens after openDelay, a quick pass opens nothing; the pointer can move
// onto the card and it stays (WCAG 1.4.13 hoverable); leaving closes after closeDelay; keyboard focus
// opens it without moving focus; Escape closes it and focus stays on the link; pressing the link
// closes it; the card is not a dialog and holds nothing focusable; anatomy (bg-raised, border-default,
// radius-lg, 16 padding, 320 wide, Avatar 40, title content-bold, description and labels
// text-secondary); light and dark; 390 with long Kinyarwanda; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/hover-card/fixtures";
// The Kinyarwanda card starts open (portalled outside the main landmark, so the axe run uses FIX).
const FIX_OPEN = `${FIX}?open=1`;
section("SOURCE");
await registryUsesPreset("hover-card");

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
const cards = (page) => page.locator('[data-rssb="hover-card"]');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

section("POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  const link = page.locator('[data-case="member"] [data-rssb="link"]');
  const attrs = await link.evaluate((a) => ({ tag: a.tagName, role: a.getAttribute("role"), expanded: a.getAttribute("aria-expanded"), popup: a.getAttribute("aria-haspopup") }));
  check(attrs.tag === "A" && attrs.role === null && attrs.expanded === null && attrs.popup === null, `the trigger stays a plain link (${JSON.stringify(attrs)})`);
  const before = await cards(page).count();
  await link.hover();
  await wait(200);
  await page.mouse.move(5, 5);
  await wait(700);
  check((await cards(page).count()) === before, "a quick pass (under 500 ms) opens nothing");
  await link.hover();
  await wait(250);
  check((await cards(page).count()) === before, "not open yet 250 ms after the pointer rests");
  await wait(450);
  check((await cards(page).count()) === before + 1, "open 500 ms after the pointer rests");
  const card = cards(page).last();
  const role = await card.evaluate((el) => ({ role: el.getAttribute("role"), focusables: el.querySelectorAll("a,button,input,[tabindex]:not([tabindex='-1'])").length }));
  check(role.role === null && role.focusables === 0, `not a dialog, nothing to press inside (${JSON.stringify(role)})`);
  // Move onto the card: it stays (hoverable).
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  await wait(600);
  check((await cards(page).count()) === before + 1, "moving the pointer onto the card keeps it open");
  await page.mouse.move(box.x + box.width + 200, box.y + box.height + 200);
  await wait(150);
  check((await cards(page).count()) === before + 1, "still open just after leaving (closeDelay)");
  await wait(400);
  check((await cards(page).count()) === before, "closed 300 ms after the pointer leaves");
  // Pressing the link closes it (the link goes to its page).
  await link.hover();
  await wait(700);
  await link.click();
  await wait(100);
  check((await cards(page).filter({ hasText: "Uwase Diane" }).count()) === 0, "pressing the link closes the card");
  await ctx.close();
}

section("KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  const before = await cards(page).count();
  await page.locator('[data-case="member"] a[href="#before"]').focus();
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.textContent);
  check(focused === "Uwase Diane", `Tab reaches the link (${focused})`);
  await wait(700);
  check((await cards(page).count()) === before + 1, "keyboard focus opens the card after the delay");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "Uwase Diane", "focus stays on the link");
  await page.keyboard.press("Escape");
  await wait(100);
  check((await cards(page).count()) === before, "Escape closes it");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "Uwase Diane", "focus stays on the link after Escape");
  await page.keyboard.press("Tab");
  await wait(400);
  check((await cards(page).count()) === before, "Tab on to the next link closes nothing open and opens nothing");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "After", "Tab moves on to the next link (the card is skipped)");
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`ANATOMY (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX_OPEN, { colorScheme: scheme });
  const card = page.locator('[data-rssb="hover-card"]').first();
  const m = await card.evaluate((el) => {
    const s = getComputedStyle(el);
    const avatar = el.querySelector('[data-rssb="avatar"]');
    const title = el.querySelector('[data-part="title"]');
    const desc = el.querySelector('[data-part="description"]');
    const dt = el.querySelector("dt");
    const dd = el.querySelector("dd");
    return {
      bg: s.backgroundColor,
      border: `${s.borderTopWidth} ${s.borderTopColor}`,
      radius: s.borderTopLeftRadius,
      pad: s.paddingTop,
      width: Math.round(el.getBoundingClientRect().width),
      shadow: s.boxShadow !== "none",
      avatar: avatar && Math.round(avatar.getBoundingClientRect().width),
      title: [getComputedStyle(title).fontSize, getComputedStyle(title).fontWeight, getComputedStyle(title).color],
      desc: [getComputedStyle(desc).fontSize, getComputedStyle(desc).color],
      dt: getComputedStyle(dt).color,
      dd: getComputedStyle(dd).color,
      lang: el.getAttribute("lang"),
    };
  });
  check(m.bg === (await colourOf(page, "bg-raised", "backgroundColor")) && m.shadow, `bg-raised with shadow-float (${m.bg})`);
  check(m.border === `1px ${await colourOf(page, "border-default", "borderTopColor")}`, `1px border-default edge (${m.border})`);
  check(m.radius === "12px" && m.pad === "16px", `radius-lg, 16 padding (${m.radius}, ${m.pad})`);
  check(m.width === 320, `320 wide (${m.width})`);
  check(m.avatar === 40, `Avatar md 40 (${m.avatar})`);
  check(m.title[0] === "16px" && m.title[1] === "700" && m.title[2] === (await colourOf(page, "text-primary")), `title content-bold text-primary (${m.title})`);
  const secondary = await colourOf(page, "text-secondary");
  check(m.desc[0] === "14px" && m.desc[1] === secondary && m.dt === secondary, "description and labels caption text-secondary");
  check(m.dd === (await colourOf(page, "text-primary")), "values text-primary");
  check(m.lang === "rw", "lang passes through to the card");
  await ctx.close();
}

section("FACILITY ICON");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="facility"] [data-rssb="link"]').hover();
  await wait(700);
  const fi = await page.locator('[data-rssb="hover-card"] [data-rssb="featured-icon"]').count();
  check(fi === 1, "icon draws a FeaturedIcon in the header");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX_OPEN, { width: 390 });
  const m = await page.locator('[data-rssb="hover-card"]').first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: Math.round(r.left), right: Math.round(r.right), vw: document.documentElement.clientWidth };
  });
  check(m.left >= 8 && m.right <= m.vw - 8, `the card stays 8 inside the screen at 390 (${JSON.stringify(m)})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
  const p2 = await open(browser, "/components/hover-card", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/hover-card");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/hover-card");
await axe(browser, FIX);

await browser.close();
done("Hover card");
