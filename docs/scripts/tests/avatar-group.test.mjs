// Avatar group checks, run by npm run test:components (or: --only avatar-group).
// Fixtures: /components/avatar-group/fixtures. Covers: a <ul> named by label with one <li> per
// avatar and one for the count; sizes 24 / 32 / 40 / 48 with overlaps 4 / 8 / 12 / 12 and the
// count's type; max (3 avatars and +3 by default, all when there are max or fewer); the count reads
// "3 more" and its tooltip lists the hidden names; the space-2 bg-surface ring; keyboard: Tab to each
// avatar opens its name, Escape closes; hover opens it; tooltips off: no tab stops; organisations
// are rounded squares; translated count; light and dark; 390; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/avatar-group/fixtures";
section("SOURCE");
await registryUsesPreset("avatar-group");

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
const group = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="avatar-group"]`).evaluate((ul) => {
    const items = [...ul.children];
    const boxes = items.map((li) => li.firstElementChild.getBoundingClientRect());
    const more = ul.querySelector('[data-part="overflow"]');
    return {
      tag: ul.tagName,
      name: ul.getAttribute("aria-label"),
      lis: items.every((li) => li.tagName === "LI"),
      count: items.length,
      avatars: ul.querySelectorAll('[data-rssb="avatar"]').length,
      names: [...ul.querySelectorAll('[data-rssb="avatar"]')].map((a) => a.getAttribute("aria-label")),
      size: Math.round(boxes[0].width),
      overlap: boxes.length > 1 ? Math.round(boxes[0].right - boxes[1].left) : 0,
      more: more ? { text: more.textContent, visible: more.querySelector('[aria-hidden="true"]').textContent, size: getComputedStyle(more).fontSize, bg: getComputedStyle(more).backgroundColor, fg: getComputedStyle(more).color, w: Math.round(more.getBoundingClientRect().width) } : null,
      shadow: getComputedStyle(ul.querySelector('[data-rssb="avatar"]')).boxShadow,
      tabs: [...ul.querySelectorAll("[tabindex]")].map((e) => e.getAttribute("tabindex")),
      radius: getComputedStyle(ul.querySelector('[data-rssb="avatar"]')).borderTopLeftRadius,
    };
  });

for (const scheme of ["light", "dark"]) {
  section(`SIZES AND COUNT (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const want = { xs: [24, 4, "10px"], sm: [32, 8, "12px"], md: [40, 12, "14px"], lg: [48, 12, "16px"] };
  for (const [k, [px, overlap, type]] of Object.entries(want)) {
    const g = await group(page, `size-${k}`);
    check(g.size === px && g.more?.w === px, `${k}: ${px} avatars and count (${g.size}, ${g.more?.w})`);
    check(g.overlap === overlap, `${k}: each overlaps the one before by ${overlap} (${g.overlap})`);
    check(g.more?.size === type, `${k}: count in ${type} (${g.more?.size})`);
  }
  const sm = await group(page, "size-sm");
  check(sm.tag === "UL" && sm.name === "Reviewers sm" && sm.lis && sm.count === 4, `a <ul> named by label, 4 <li> (${sm.count})`);
  check(sm.avatars === 3 && sm.more?.visible === "+3" && sm.more?.text.includes("3 more"), `max 4: 3 avatars and "+3", read "3 more" (${sm.more?.text})`);
  check(sm.names.join() === "Uwase Mutoni,Mugisha Eric,Ingabire Diane", "avatars named by the person's name, in order");
  check(sm.more.bg === (await colourOf(page, "bg-muted", "backgroundColor")) && sm.more.fg === (await colourOf(page, "text-secondary")), "count: text-secondary on bg-muted");
  const surface = await colourOf(page, "bg-surface", "backgroundColor");
  check(sm.shadow.includes(surface) && sm.shadow.includes("2px"), `a space-2 bg-surface ring (${sm.shadow})`);
  await ctx.close();
}

section("MAX, TOOLTIPS OFF, ORGANISATIONS, TRANSLATED");
{
  const { ctx, page } = await open(browser, FIX);
  const few = await group(page, "few");
  check(few.avatars === 2 && few.more === null, "fewer than max: all shown, no count");
  const exact = await group(page, "exact");
  check(exact.avatars === 4 && exact.more === null, "exactly max: all four shown, no count");
  const six = await group(page, "max6");
  check(six.avatars === 5 && six.more?.visible === "+2", `max 6 with 7 people: 5 avatars and +2 (${six.more?.visible})`);
  const off = await group(page, "no-tooltips");
  check(off.tabs.length === 0, `tooltips off: no tab stops (${off.tabs.length})`);
  const org = await group(page, "organisations");
  check(org.radius !== "9999px" && org.radius !== "50%", `organisations are rounded squares (${org.radius})`);
  const rw = await group(page, "translated");
  check(rw.more?.text.includes("abandi 3"), `translated count (${rw.more?.text})`);
  await ctx.close();
}

section("KEYBOARD AND POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  const sm = page.locator('[data-case="size-sm"] [data-rssb="avatar-group"]');
  await sm.locator('[data-rssb="avatar"]').first().focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  let tip = page.locator('[data-rssb="tooltip"]');
  await tip.first().waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
  check((await tip.first().textContent())?.includes("Uwase Mutoni"), `focus on the first avatar shows its name (${await tip.first().textContent().catch(() => "")})`);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  check((await page.locator('[data-rssb="tooltip"]').first().textContent())?.includes("Mugisha Eric"), "Tab moves to the next avatar and its name");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  const moreTip = await page.locator('[data-rssb="tooltip"]').first().textContent();
  check(moreTip?.includes("Habimana Jean Paul, Niyonsaba Grace, Kayitesi Aline"), `the count's tooltip lists the hidden names (${moreTip})`);
  const described = await page.evaluate(() => document.activeElement.getAttribute("aria-describedby"));
  check(Boolean(described), "the count is described by its tooltip");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.locator('[data-rssb="tooltip"]').count()) === 0, "Escape closes the tooltip");
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check(ring !== "none", `the focused item shows the focus ring (${ring})`);
  await page.mouse.move(0, 0);
  await page.locator('[data-case="size-md"] [data-rssb="avatar"]').nth(1).hover();
  await page.waitForTimeout(700);
  check((await page.locator('[data-rssb="tooltip"]').first().textContent().catch(() => ""))?.includes("Mugisha Eric"), "hover shows the name");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/avatar-group");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/avatar-group");
await axe(browser, FIX);

await browser.close();
done("Avatar group");
