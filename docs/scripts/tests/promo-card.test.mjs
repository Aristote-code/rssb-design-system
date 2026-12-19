// Promo card checks, run by npm run test:components.
// Fixtures: /components/promo-card/fixtures ([data-case] compact, banner, banner-dismissible).
// Checks: the gradient surface (bg-gradient-brand), compact radius-md with the hard underline, banner
// radius-xl; words text-on-primary; the on-brand action and its white focus ring on the gradient;
// Dismiss (a 24 target or more, named, focus moves on, onDismiss called); the picture hidden below md;
// the side menu: shown on member screens above the footer, gone in the collapsed rail (none on staff),
// hidden first on a short window (600 high keeps the User chip and three items); 390 wide; console, axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("promo-card");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIX = "/components/promo-card/fixtures";

const token = (page, t, prop = "color") =>
  page.evaluate(
    ([t, prop]) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style[prop] = `var(--rssb-${t})`;
      const c = getComputedStyle(d)[prop];
      d.remove();
      return c;
    },
    [t, prop],
  );

section("LOOK");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const gradient = await token(page, "gradient-brand", "backgroundImage");
  const white = await token(page, "text-on-primary");
  const underline = await token(page, "shadow-brand-underline", "boxShadow");
  const accent = await token(page, "bg-brand-accent", "backgroundColor");
  const r = await page.evaluate(() => {
    const read = (sel) => {
      const el = document.querySelector(sel);
      const cs = getComputedStyle(el);
      const title = el.querySelector('[data-part="title"]');
      const action = el.querySelector('[data-part="action"] [data-rssb="button"]');
      const dismiss = el.querySelector('[data-part="dismiss"]');
      return {
        bg: cs.backgroundImage,
        radius: cs.borderTopLeftRadius,
        shadow: cs.boxShadow,
        titleColour: getComputedStyle(title).color,
        titleSize: getComputedStyle(title).fontSize,
        descColour: getComputedStyle(el.querySelector('[data-part="description"]')).color,
        descSize: getComputedStyle(el.querySelector('[data-part="description"]')).fontSize,
        actionBg: action ? getComputedStyle(action).backgroundColor : null,
        actionImage: action ? getComputedStyle(action).backgroundImage : null,
        dismiss: dismiss ? { name: dismiss.getAttribute("aria-label"), w: dismiss.getBoundingClientRect().width, h: dismiss.getBoundingClientRect().height } : null,
        label: el.getAttribute("aria-labelledby") ? document.getElementById(el.getAttribute("aria-labelledby"))?.textContent : null,
        role: el.getAttribute("role") ?? el.tagName.toLowerCase(),
      };
    };
    return { compact: read('[data-case="compact"] [data-rssb="promo-card"]'), banner: read('[data-case="banner"] [data-rssb="promo-card"]') };
  });
  const c = r.compact;
  const b = r.banner;
  check(c.bg === gradient && b.bg === gradient, `${colorScheme}: both variants on bg-gradient-brand`);
  check(c.radius === "8px" && c.shadow.endsWith(underline), `${colorScheme}: compact radius-md with the hard indigo underline (${c.radius}, ${c.shadow})`);
  check(b.radius === "16px" && b.shadow === "none", `${colorScheme}: banner radius-xl, no shadow (${b.radius})`);
  check([c.titleColour, c.descColour, b.titleColour, b.descColour].every((x) => x === white), `${colorScheme}: every word text-on-primary`);
  check(c.titleSize === "16px" && c.descSize === "14px" && b.titleSize === "18px", `${colorScheme}: title content-bold, sentence caption-regular (14, never 10), banner title highlight-medium (${c.titleSize}/${c.descSize}/${b.titleSize})`);
  check(c.actionBg === accent && c.actionImage === "none", `${colorScheme}: the action is the flat on-brand Button (${c.actionBg})`);
  check(c.dismiss && c.dismiss.name === "Dismiss" && c.dismiss.w >= 24 && c.dismiss.h >= 24 && !b.dismiss, `${colorScheme}: compact has Dismiss (named, ${c.dismiss?.w}x${c.dismiss?.h}); a banner has none unless asked`);
  check(c.role === "group" && c.label === "Want to go further?" && b.role === "section" && b.label === "Save for your retirement", `${colorScheme}: named by its title (${c.role}, ${b.role})`);
  await ctx.close();
}

section("FOCUS RING ON THE GRADIENT");
{
  const { ctx, page } = await open(browser, FIX);
  const inverse = await token(page, "border-focus-inverse");
  await page.locator('[data-case="compact"] [data-part="action"] button').focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const ring = await page.evaluate(() => {
    const b = document.activeElement;
    return { colour: getComputedStyle(b).outlineColor, w: getComputedStyle(b).outlineWidth, style: getComputedStyle(b).outlineStyle };
  });
  check(ring.colour === inverse && ring.w === "2px" && ring.style !== "none", `the on-brand action shows the white focus ring (${JSON.stringify(ring)})`);
  await ctx.close();
}

section("DISMISS");
for (const how of ["keyboard", "pointer"]) {
  const { ctx, page } = await open(browser, FIX);
  const btn = page.locator('[data-case="compact"] [data-part="dismiss"]');
  if (how === "keyboard") {
    await btn.focus();
    await page.keyboard.press("Enter");
  } else await btn.click();
  await page.waitForTimeout(100);
  const r = await page.evaluate(() => ({
    gone: !document.querySelector('[data-case="compact"] [data-rssb="promo-card"]'),
    focus: document.activeElement?.getAttribute("data-testid"),
    called: document.body.getAttribute("data-dismissed"),
  }));
  check(r.gone && r.focus === "after" && r.called === "compact", `${how}: Dismiss removes the card, focus moves to the next thing, onDismiss is called (${JSON.stringify(r)})`);
  await ctx.close();
}

section("PICTURE AND WIDTHS");
for (const width of [390, 1440]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const r = await page.evaluate(() => {
    const card = document.querySelector('[data-case="banner-dismissible"] [data-rssb="promo-card"]');
    const media = card.querySelector('[data-part="media"]');
    return { media: getComputedStyle(media).display, rises: Math.round(card.getBoundingClientRect().top - media.getBoundingClientRect().top), over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  if (width === 390) check(r.media === "none", `390: the picture is hidden below md (${r.media})`);
  else check(r.media !== "none" && r.rises > 0, `1440: the picture shows and rises past the top edge (${r.rises})`);
  check(r.over <= 0, `${width}: no sideways scroll (${r.over})`);
  await ctx.close();
}

section("IN THE SIDE MENU");
{
  const { ctx, page } = await open(browser, "/screens/dashboard/member-phone", { width: 1440, height: 900 });
  const r = await page.evaluate(() => {
    const nav = document.querySelector('nav[data-rssb="side-navigation"]');
    const row = nav.querySelector('[data-part="promo-row"]');
    const footer = nav.querySelector('[data-part="footer-row"]');
    return { has: !!row?.querySelector('[data-rssb="promo-card"][data-variant="compact"]'), above: row && footer ? row.getBoundingClientRect().bottom <= footer.getBoundingClientRect().top + 1 : false, inMain: document.querySelectorAll('main [data-rssb="promo-card"]').length };
  });
  check(r.has && r.above && r.inMain === 0, `member menu: the card sits above the footer, and nothing in the content promotes it again (${JSON.stringify(r)})`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/screens/dashboard/member-phone", { width: 1280, height: 600 });
  const r = await page.evaluate(() => {
    const nav = document.querySelector('nav[data-rssb="side-navigation"]');
    const items = [...nav.querySelectorAll('[data-part="body"] a')].filter((a) => {
      const b = a.getBoundingClientRect();
      return b.height > 0 && b.bottom <= window.innerHeight;
    }).length;
    const footer = nav.querySelector('[data-part="footer-row"]').getBoundingClientRect();
    const row = nav.querySelector('[data-part="promo-row"]');
    return { items, footerOn: footer.bottom <= window.innerHeight + 1, shown: row ? getComputedStyle(row).display !== "none" : false };
  });
  check(r.items >= 3 && r.footerOn, `600 high: the footer stays on screen and three items or more show (${JSON.stringify(r)})`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/screens/dashboard/member-phone", { width: 1280, height: 440 });
  const r = await page.evaluate(() => {
    const row = document.querySelector('nav[data-rssb="side-navigation"] [data-part="promo-row"]');
    return { hidden: row ? getComputedStyle(row).display === "none" : true };
  });
  check(r.hidden, "a very short window: the card gives way first");
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/screens/dashboard/staff", { width: 1440 });
  const n = await page.locator('[data-rssb="promo-card"]').count();
  check(n === 0, `a staff menu never has a promo card (${n})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/promo-card");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/promo-card");
await axe(browser, FIX);

await browser.close();
done("Promo card");
