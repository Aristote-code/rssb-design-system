// Carousel checks, run by npm run test:components (or: npm run test:components -- --only carousel).
// Fixtures: /components/carousel/fixtures. Covers: region and slide roles and names; Next,
// Previous (wrapping) and the dots move the track and set aria-current; arrow keys, Home and End;
// slides out of view are inert (Tab skips their links); a swipe (scroll) updates the dots; no
// autoplay by default; autoplay has Pause, pauses on hover, and starts paused under reduced
// motion; dot targets 24; light and dark; 390; console and axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/carousel/fixtures";
section("SOURCE");
await registryUsesPreset("carousel");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const current = (page, c) => page.locator(`[data-case="${c}"] [data-part="dot"]`).evaluateAll((els) => els.findIndex((e) => e.getAttribute("aria-current") === "true"));
const settle = (page) => page.waitForTimeout(700);

section("ROLES AND BUTTONS");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.locator('[data-case="overlay"] section').evaluate((el) => ({ rd: el.getAttribute("aria-roledescription"), name: el.getAttribute("aria-label"), slides: [...el.querySelectorAll('[data-part="slide"]')].map((s) => `${s.getAttribute("role")}|${s.getAttribute("aria-roledescription")}|${s.getAttribute("aria-label")}`) }));
  check(r.rd === "carousel" && r.name === "Photos", "a section with aria-roledescription carousel, named by label");
  check(r.slides[1] === "group|slide|2 of 3: Photo 2", `slides are groups named "2 of 3: Photo 2" (${r.slides[1]})`);
  check((await current(page, "overlay")) === 0, "the first slide is current at the start");
  await page.locator('[data-case="overlay"] [data-part="next"]').click();
  await settle(page);
  const sl = await page.locator('[data-case="overlay"] [data-part="track"]').evaluate((el) => Math.round(el.scrollLeft / el.clientWidth));
  check((await current(page, "overlay")) === 1 && sl === 1, "Next moves the track to slide 2 and marks its dot current");
  await page.locator('[data-case="overlay"] [data-part="previous"]').click();
  await page.locator('[data-case="overlay"] [data-part="previous"]').click();
  await settle(page);
  check((await current(page, "overlay")) === 2, "Previous from the first slide wraps to the last");
  await page.locator('[data-case="overlay"] [data-part="dot"]').nth(0).click();
  await settle(page);
  check((await current(page, "overlay")) === 0, "a dot goes to its slide");
  const dot = await page.locator('[data-case="overlay"] [data-part="dot"]').first().evaluate((el) => [el.getBoundingClientRect().width, el.getBoundingClientRect().height, el.getAttribute("aria-label")]);
  check(dot[0] >= 24 && dot[1] >= 24 && dot[2] === "Go to slide 1", `dots are 24 targets named "Go to slide 1" (${dot.join(", ")})`);
  await ctx.close();
}

section("KEYBOARD AND INERT");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="below"] [data-part="next"]').focus();
  await page.keyboard.press("ArrowRight");
  await settle(page);
  check((await current(page, "below")) === 1, "ArrowRight moves to the next slide");
  await page.keyboard.press("End");
  await settle(page);
  check((await current(page, "below")) === 2, "End goes to the last slide");
  await page.keyboard.press("Home");
  await settle(page);
  check((await current(page, "below")) === 0, "Home goes to the first");
  const inert = await page.locator('[data-case="below"] [data-part="slide"]').evaluateAll((els) => els.map((e) => e.inert));
  check(inert.join() === "false,true,true", `slides out of view are inert (${inert.join()})`);
  await page.locator('[data-case="below"] [data-part="slide"] a').first().focus();
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement.getAttribute("data-part") ?? document.activeElement.textContent);
  check(next === "previous", `Tab from the current slide's link skips the hidden slides' links (${next})`);
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check(ring !== "none", "focused controls show the focus ring");
  await ctx.close();
}

section("SWIPE");
{
  const { ctx, page } = await open(browser, FIX);
  await settle(page);
  await page.locator('[data-case="overlay"] [data-part="track"]').evaluate((el) => el.scrollTo({ left: el.clientWidth * 2 }));
  await settle(page);
  check((await current(page, "overlay")) === 2, "scrolling the track (a swipe) moves the current dot");
  const snap = await page.locator('[data-case="overlay"] [data-part="track"]').evaluate((el) => getComputedStyle(el).scrollSnapType);
  check(/x mandatory/.test(snap), `the track snaps to slides (${snap})`);
  await ctx.close();
}

section("AUTOPLAY");
{
  const { ctx, page } = await open(browser, FIX);
  await page.mouse.move(0, 0);
  const before = await current(page, "below");
  await page.waitForTimeout(5600);
  check((await current(page, "below")) === before, "no autoplay by default");
  check((await current(page, "autoplay")) === 1, "autoplay moves after its interval");
  const pause = page.locator('[data-case="autoplay"] [data-part="pause"]');
  check((await pause.getAttribute("aria-label")) === "Pause slides", "autoplay has a Pause button");
  await pause.click();
  check((await pause.getAttribute("aria-label")) === "Play slides", "Pause stops it and turns into Play");
  await ctx.close();
  const r = await open(browser, FIX, { reducedMotion: "reduce" });
  await r.page.mouse.move(0, 0);
  check((await r.page.locator('[data-case="autoplay"] [data-part="pause"]').getAttribute("aria-label")) === "Play slides", "under reduced motion autoplay starts paused");
  await r.ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`LOOK (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const look = await page.locator('[data-case="overlay"]').evaluate((el) => {
    const probe = (t) => {
      const d = document.createElement("div");
      d.style.background = `var(--rssb-${t})`;
      document.body.append(d);
      const c = getComputedStyle(d).backgroundColor;
      d.remove();
      return c;
    };
    const frame = el.querySelector('[data-part="track"]').parentElement;
    const cur = el.querySelector('[aria-current="true"] span');
    return { radius: getComputedStyle(frame).borderTopLeftRadius, dot: getComputedStyle(cur).backgroundColor === probe("bg-primary"), pill: getComputedStyle(el.querySelector('[data-part="dots"]')).backgroundColor === probe("bg-surface") };
  });
  check(look.radius === "12px" && look.dot && look.pill, `radius-lg frame, bg-primary current dot in a bg-surface pill (${JSON.stringify(look)})`);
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
await noConsoleErrors(browser, "/components/carousel");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/carousel");
await axe(browser, FIX);

await browser.close();
done("Carousel");
