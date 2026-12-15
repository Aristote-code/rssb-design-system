// Selection bar checks, run by npm run test:components.
// 1. Pictures (position static): toolbar role and name, the count, Clear selection, at most four
//    actions with the destructive one last and red, More with its groups, nothing at count 0, the
//    narrow bar putting what does not fit into More.
// 2. The floating bar over a table: hidden until a row is ticked, appears without taking focus,
//    the polite status announces the count, it sits at the bottom centre (full width at 390, above a
//    BottomNavigation when one shows), Left and Right move between its buttons, Escape in the bar
//    clears and returns focus, Escape on a row checkbox clears, Clear selection clears, an action runs
//    with the ticked rows, Escape in More only closes the menu, reduced motion shows it at once.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("selection-bar");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const URL = "/components/selection-bar/fixtures";
const bar = (page, name) => page.getByRole("toolbar", { name });

section("PICTURES");
{
  const { ctx, page } = await open(browser, URL);
  const one = bar(page, "One selected");
  check((await one.count()) === 1, 'role="toolbar" named by label');
  check((await one.innerText()).includes("1 selected"), "the count reads 1 selected");
  check((await one.getByRole("button", { name: "Clear selection" }).count()) === 1, "an icon Button named Clear selection");
  check((await one.locator("[data-part=more]").count()) === 0, "no More without more actions or groups");

  const several = bar(page, "Several selected");
  const labels = await several.locator("[data-part=action]").allInnerTexts();
  check(labels.join("|") === "Resend|Send a message|Delete", `destructive last: ${labels.join(", ")}`);
  const del = several.locator("[data-part=action]").last();
  const red = await del.evaluate((el) => getComputedStyle(el).color);
  const quiet = await several.locator("[data-part=action]").first().evaluate((el) => getComputedStyle(el).color);
  check(red !== quiet && /^rgb\((1\d\d|2\d\d), /.test(red), `Delete is red (${red}), the others white (${quiet})`);
  check((await several.locator("a[data-part=action]").getAttribute("href")) === "#send", "a link action renders its link with the label");
  const h = await several.locator("[data-part=action]").first().evaluate((el) => el.getBoundingClientRect().height);
  check(Math.round(h) === 36, `actions are sm (${h})`);
  const surface = await several.evaluate((el) => getComputedStyle(el).backgroundColor);
  check(surface !== "rgba(0, 0, 0, 0)", `the bar has its dark surface (${surface})`);

  // The bar's box before More opens: an open menu hides the rest of the page from the accessibility tree.
  const bb = await several.boundingBox();
  await several.locator("[data-part=more]").click();
  const menu = page.getByRole("menu");
  await menu.waitFor();
  const groups = await menu.locator('[role="group"]').count();
  const text = await menu.innerText();
  check(groups === 2 && text.includes("Set or change") && text.includes("Apply an action"), `More shows the labelled groups (${groups})`);
  check(bb.width > 0, "the bar has a box");
  await page.keyboard.press("Escape");

  const six = bar(page, "Six actions");
  const shown = await six.locator("[data-part=action]").allInnerTexts();
  check(shown.length === 4 && !shown.includes("Delete"), `four of six actions show (${shown.join(", ")})`);
  await six.locator("[data-part=more]").click();
  const items = await page.getByRole("menuitem").allInnerTexts();
  check(items.map((s) => s.trim()).join("|") === "Print|Delete", `the rest go into More, Delete last (${items.join(", ")})`);
  await page.keyboard.press("Escape");

  const narrow = bar(page, "Narrow");
  const fit = await narrow.locator("[data-part=action]").count();
  const nb = await narrow.boundingBox();
  check(fit < 3 && (await narrow.locator("[data-part=more]").count()) === 1 && nb.width <= 320.5, `at 320 wide ${fit} action(s) show and the rest go into More (${Math.round(nb.width)} wide)`);

  check((await bar(page, "None selected").count()) === 0, "count 0: no bar");
  await ctx.close();
}

section("FLOATING BAR");
for (const width of [1440, 390]) {
  const { ctx, page } = await open(browser, URL, { width, height: 800 });
  const live = bar(page, "Selected messages");
  check((await live.count()) === 0, `${width}: hidden until a row is ticked`);
  const row = page.getByRole("checkbox", { name: "Select message MSG-2026-18204" });
  await row.click();
  await live.waitFor();
  await page.waitForTimeout(250);
  check(await row.evaluate((el) => el === document.activeElement), `${width}: the bar appears without taking focus`);
  const status = await page.locator('[role="status"].sr-only').evaluateAll((els) => els.map((e) => e.textContent));
  check(status.includes("1 selected"), `${width}: the polite status says 1 selected`);
  const b = await live.boundingBox();
  const vw = width;
  if (width === 1440) {
    check(Math.abs(b.x + b.width / 2 - vw / 2) <= 1 && Math.abs(800 - (b.y + b.height) - 24) <= 1, `1440: centred, 24 above the bottom (x ${Math.round(b.x)}, bottom ${Math.round(800 - b.y - b.height)})`);
  } else {
    check(Math.round(b.width) === 390 && Math.round(b.y + b.height) === 800, `390: full width at the bottom (${Math.round(b.width)} wide, bottom at ${Math.round(b.y + b.height)})`);
  }
  await page.getByRole("checkbox", { name: "Select message MSG-2026-18199" }).click();
  check((await live.innerText()).includes("2 selected"), `${width}: two ticked reads 2 selected`);

  // Keyboard inside the bar.
  await live.getByRole("button", { name: "Clear selection" }).focus();
  await page.keyboard.press("ArrowRight");
  const next = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check(next === "Resend", `${width}: ArrowRight moves to the first action (${next})`);
  await page.keyboard.press("End");
  const last = await page.evaluate(() => document.activeElement?.getAttribute("data-part"));
  check(last === "more", `${width}: End moves to More (${last})`);
  const tb = await live.locator("[data-part=more]").boundingBox();
  await page.keyboard.press("Enter");
  await page.getByRole("menu").waitFor();
  await page.waitForTimeout(250);
  const mb = await page.getByRole("menu").boundingBox();
  check(mb.y + mb.height <= tb.y + 1, `${width}: More opens above its button (menu bottom ${Math.round(mb.y + mb.height)}, button top ${Math.round(tb.y)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await live.count()) === 1, `${width}: Escape in More closes the menu, the selection stays`);
  await live.getByRole("button", { name: "Resend" }).click();
  check((await page.locator("[data-log]").innerText()).trim() === "resend MSG-2026-18204,MSG-2026-18199", `${width}: the action runs with the ticked rows`);
  await live.getByRole("button", { name: "Resend" }).focus();
  await page.keyboard.press("Escape");
  await live.waitFor({ state: "detached" });
  await page.waitForTimeout(100);
  const back = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check(back === "Select message MSG-2026-18199", `${width}: Escape in the bar clears and focus goes back (${back})`);

  // Escape on a row checkbox, and Clear selection.
  await row.click();
  await live.waitFor();
  await row.focus();
  await page.keyboard.press("Escape");
  await live.waitFor({ state: "detached" });
  check(!(await row.isChecked()), `${width}: Escape on a row checkbox clears`);
  await row.click();
  await live.getByRole("button", { name: "Clear selection" }).click();
  await live.waitFor({ state: "detached" });
  check(!(await row.isChecked()), `${width}: Clear selection clears`);
  await ctx.close();
}

section("ABOVE THE BOTTOM NAVIGATION");
{
  const { ctx, page } = await open(browser, `${URL}?nav=1`, { width: 390, height: 800 });
  await page.getByRole("checkbox", { name: "Select message MSG-2026-18204" }).click();
  const live = bar(page, "Selected messages");
  await live.waitFor();
  await page.waitForTimeout(250);
  const b = await live.boundingBox();
  const nav = await page.locator('[data-rssb="bottom-navigation"]').boundingBox();
  check(Math.abs(b.y + b.height - nav.y) <= 1, `the bar sits on top of the BottomNavigation (bar bottom ${Math.round(b.y + b.height)}, nav top ${Math.round(nav.y)})`);
  await ctx.close();
}

section("REDUCED MOTION");
{
  const { ctx, page } = await open(browser, URL, { reducedMotion: "reduce" });
  await page.getByRole("checkbox", { name: "Select message MSG-2026-18204" }).click();
  const live = bar(page, "Selected messages");
  await live.waitFor();
  const t = await live.evaluate((el) => getComputedStyle(el).transitionDuration);
  const o = await live.evaluate((el) => getComputedStyle(el).opacity);
  // The page's own reduced-motion rule may leave a token 0.001s: anything under 10 ms is no motion.
  check(parseFloat(t) < 0.01 && o === "1", `no slide under reduced motion (transition ${t}, opacity ${o})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/selection-bar");
await noConsoleErrors(browser, URL);
section("AXE");
await axe(browser, "/components/selection-bar");

await browser.close();
done("Selection bar");
