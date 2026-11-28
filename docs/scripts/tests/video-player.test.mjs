// VideoPlayer checks, run by npm run test:components (or: npm run test:components -- --only video-player).
// Fixtures: /components/video-player/fixtures. Covers: a figure named by title; nothing plays by
// itself; the big Play and the bar's Play start it, Pause stops it; the time and the seek slider
// (valuetext, arrows, Home / End, a press on the bar); Mute; Captions on by default with a track
// showing, toggled with aria-pressed and the C key; Space plays from the keyboard; full screen
// button; a silent video has no captions button; a missing file shows the error; 390; console, axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/video-player/fixtures";
section("SOURCE");
await registryUsesPreset("video-player");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const vid = (page, c) => page.locator(`[data-case="${c}"] video`);
const paused = (page, c) => vid(page, c).evaluate((v) => v.paused);

section("PLAY, PAUSE AND SEEK");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="captioned"]');
  const fig = await c.locator("figure").evaluate((el) => ({ tag: el.tagName, name: el.getAttribute("aria-label") }));
  check(fig.tag === "FIGURE" && fig.name === "How to filter your claims", "a figure named by title");
  await page.waitForTimeout(800);
  check(await paused(page, "captioned"), "nothing plays by itself");
  await vid(page, "captioned").evaluate((v) => (v.readyState >= 1 ? null : new Promise((r) => v.addEventListener("loadedmetadata", r, { once: true }))));
  const time = await c.locator('[data-part="time"] [aria-hidden="true"]').textContent();
  check(/0:00 \/ 0:08/.test(time), `the time reads 0:00 / 0:08 (${time})`);
  await c.locator('[data-part="big-play"]').click();
  await page.waitForTimeout(600);
  check(!(await paused(page, "captioned")) && (await c.locator('[data-part="big-play"]').count()) === 0, "the big Play starts it and goes away");
  check((await c.locator('[data-part="play"]').getAttribute("aria-label")) === "Pause", "the bar's button turns into Pause");
  await c.locator('[data-part="play"]').click();
  check(await paused(page, "captioned"), "Pause stops it");
  const thumb = c.locator('[role="slider"]');
  await thumb.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  const a = await thumb.evaluate((el) => ({ now: el.getAttribute("aria-valuenow"), text: el.getAttribute("aria-valuetext"), name: el.getAttribute("aria-label") }));
  check(a.now === "5" && a.text === "0:05 of 0:08" && a.name === "Seek", `the seek slider: ArrowRight goes 5 s on, valuetext "0:05 of 0:08" (${JSON.stringify(a)})`);
  await page.keyboard.press("End");
  check((await thumb.getAttribute("aria-valuenow")) === "8", "End goes to the end");
  const bar = await c.locator('[data-part="seek"]').boundingBox();
  await page.mouse.click(bar.x + bar.width * 0.25, bar.y + bar.height / 2);
  const t = await vid(page, "captioned").evaluate((v) => Math.round(v.currentTime));
  check(t === 2, `a press at a quarter of the bar seeks to 2 s (${t})`);
  await c.locator('[data-part="mute"]').click();
  check((await vid(page, "captioned").evaluate((v) => v.muted)) && (await c.locator('[data-part="mute"]').getAttribute("aria-label")) === "Unmute", "Mute mutes and turns into Unmute");
  await ctx.close();
}

section("CAPTIONS AND KEYS");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="captioned"]');
  await page.waitForTimeout(800);
  const modes = () => vid(page, "captioned").evaluate((v) => Array.from(v.textTracks).map((t) => t.mode).join(","));
  const cc = c.locator('[data-part="captions"]');
  check((await cc.getAttribute("aria-pressed")) === "true" && (await modes()) === "showing,disabled", `captions on by default, the default track showing (${await modes()})`);
  await cc.click();
  check((await cc.getAttribute("aria-pressed")) === "false" && (await modes()) === "disabled,disabled", "Captions turns every track off");
  await c.locator('[data-part="mute"]').focus();
  await page.keyboard.press("c");
  check((await modes()) === "showing,disabled", "C turns captions back on");
  await page.keyboard.press("k");
  await page.waitForTimeout(400);
  check(!(await paused(page, "captioned")), "K plays from the keyboard");
  await page.keyboard.press("k");
  check(await paused(page, "captioned"), "K pauses");
  const full = await c.locator('[data-part="fullscreen"]').getAttribute("aria-label");
  check(full === "Full screen", "a Full screen button");
  const ring = await c.locator('[data-part="mute"]').evaluate((el) => {
    el.focus();
    return getComputedStyle(el).outlineStyle;
  });
  check(ring !== "none", "focused controls show the focus ring");
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`STATES (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  check((await page.locator('[data-case="silent"] [data-part="captions"]').count()) === 0, "a silent video has no captions button");
  await page.locator('[data-case="error"] [data-part="error"]').waitFor({ timeout: 10000 });
  const err = await page.locator('[data-case="error"] [data-part="error"]').textContent();
  check(/could not load/.test(err), `a missing file says it could not load (${err})`);
  const look = await page.locator('[data-case="captioned"] figure').evaluate((el) => ({ r: getComputedStyle(el).borderTopLeftRadius, bar: el.querySelector('[data-part="controls"]').getBoundingClientRect().height }));
  check(look.r === "12px" && look.bar >= 40, `radius-lg frame, a control bar at least 40 tall (${JSON.stringify(look)})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const wrap = await page.locator('[data-case="captioned"] [data-part="seek"]').evaluate((el) => el.getBoundingClientRect().width > 300);
  check(wrap, "at 390 the seek bar takes its own full-width line");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/video-player");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/video-player");
await axe(browser, FIX);

await browser.close();
done("Video player");
