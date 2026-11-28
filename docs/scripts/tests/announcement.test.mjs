// Announcement checks in a real browser, plus a static check of its source. Run by npm run
// test:components (or alone: npm run test:components -- --only announcement).
//
// 0. Source: registry/ui/announcement.tsx styles itself with RSSB preset classes only.
// 1. Steps: a Modal dialog named by the step's title, one progress segment per step, "1 of 3", no
//    Back on step 1, focus opens on Next; the action shows on its step.
// 2. Progress: the segment fills over the step's duration and the next step starts when it ends.
// 3. Pause: the button (Pause / Play) stops the fill; play resumes it.
// 4. Reduced motion (prop and prefers-reduced-motion): no autoplay, a large play button in the middle,
//    and a played step never advances by itself.
// 5. Keyboard: Right / Left arrows move between steps and announce "Step 2 of 3: <title>"; focus moves
//    to Next when Back goes away; Tab stays inside; Escape closes.
// 6. Last step: the button says Got it and closes; onSeen gets the release; focus returns to the trigger.
// 7. Layout: 800 wide on desktop, stage 16:10 inset 16 with radius-lg; at 390 a full-height sheet with
//    Back and Next sharing the width.
// 8. Media: an image shows its alt and no progress; a video is muted, inline, with its poster.
// 9. No console errors (page and fixtures, light and dark, 1440 and 390); axe when AXE_PATH is set.
import { existsSync } from "node:fs";
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/announcement";
const FIX = "/components/announcement/fixtures";
const PANEL = '[data-rssb="modal"]';

section("SOURCE");
await registryUsesPreset("announcement");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const isOpen = (page) => page.locator(PANEL).count().then((n) => n > 0);
async function openCase(page, id) {
  if (await isOpen(page)) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
  }
  await page.getByTestId(id).click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(100);
}
const state = (page) =>
  page.evaluate((sel) => {
    const d = document.querySelector(sel);
    const name = document.getElementById(d.getAttribute("aria-labelledby"))?.textContent;
    const fills = [...d.querySelectorAll('[data-part="segment"]')].map((s) => Number(s.dataset.fill));
    const play = d.querySelector('[data-part="play"]');
    return {
      role: d.getAttribute("role"),
      name,
      step: Number(d.dataset.step),
      playing: d.hasAttribute("data-playing"),
      fills,
      count: d.querySelector('[data-part="step"]')?.textContent ?? null,
      back: Boolean(d.querySelector('[data-part="back"]')),
      next: d.querySelector('[data-part="next"]')?.textContent,
      action: d.querySelector('[data-part="action"]')?.textContent ?? null,
      play: play?.getAttribute("aria-label") ?? null,
      playCentred: play ? play.parentElement.className.includes("inset-0") : null,
      live: d.querySelector('[data-part="live"]')?.textContent,
      active: document.activeElement?.getAttribute("data-part") ?? document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim(),
      inside: d.contains(document.activeElement),
    };
  }, PANEL);

// ---- 1. Steps ---------------------------------------------------------------------------------
{
  section("STEPS");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "slow");
  const s = await state(page);
  check(s.role === "dialog", `role="dialog" (${s.role})`);
  check(s.name === "Filter claims by status", `named by the step title (${s.name})`);
  check(s.fills.length === 3, `one progress segment per step (${s.fills.length})`);
  check(s.count === "1 of 3" && !s.back && s.next === "Next", `footer: "1 of 3", no Back, Next (${s.count}, back ${s.back}, ${s.next})`);
  check(s.active === "next", `focus opens on Next (${s.active})`);
  check(s.action === null, "no action on a step without one");
  await page.locator('[data-part="next"]').click();
  await page.waitForTimeout(100);
  const s2 = await state(page);
  check(s2.step === 2 && s2.back && s2.action === "Open statements", `Next: step 2 with Back and the step's action (${s2.step}, ${s2.back}, ${s2.action})`);
  check(s2.name === "Download statements as PDF", `the dialog's name follows the step (${s2.name})`);
  await ctx.close();
}

// ---- 2. Progress advance ----------------------------------------------------------------------
{
  section("PROGRESS");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "three");
  const a = await state(page);
  check(a.playing, "plays on open when motion is allowed");
  await page.waitForTimeout(600);
  const b = await state(page);
  check(b.step === 1 && b.fills[0] > 0.2 && b.fills[0] < 1, `the current segment fills over the duration (${b.fills[0]})`);
  await page.waitForTimeout(1000);
  const c = await state(page);
  check(c.step === 2 && c.fills[0] === 1, `the next step starts when the segment is full (step ${c.step}, ${c.fills.join(",")})`);
  check(c.live === "Step 2 of 3: Download statements as PDF", `the step change is announced politely (${c.live})`);
  await page.waitForTimeout(1500);
  const d = await state(page);
  check(d.step === 3, `auto-advance reaches the last step (${d.step})`);
  await page.waitForTimeout(1400);
  const e = await state(page);
  check(e.step === 3 && !e.playing && e.fills[2] === 1 && (await isOpen(page)), `the last step stops, full, and stays open (${e.step}, playing ${e.playing})`);
  await ctx.close();
}

// ---- 3. Pause ----------------------------------------------------------------------------------
{
  section("PAUSE");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "slow");
  await page.waitForTimeout(400);
  const a = await state(page);
  check(a.play === "Pause" && !a.playCentred, `while playing: a Pause button in the stage corner (${a.play})`);
  await page.locator('[data-part="play"]').click();
  const b = await state(page);
  await page.waitForTimeout(700);
  const c = await state(page);
  check(!c.playing && c.play === "Play" && b.fills[0] > 0 && c.fills[0] === b.fills[0], `pause stops the fill (${b.fills[0]} -> ${c.fills[0]})`);
  check(c.active === "play", `focus stays on the button (${c.active})`);
  await page.locator('[data-part="play"]').click();
  await page.waitForTimeout(500);
  const d = await state(page);
  check(d.playing && d.fills[0] > c.fills[0], `play resumes it (${c.fills[0]} -> ${d.fills[0]})`);
  await ctx.close();
}

// ---- 4. Reduced motion -------------------------------------------------------------------------
{
  section("REDUCED MOTION");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "reduced");
  await page.waitForTimeout(800);
  const a = await state(page);
  check(!a.playing && a.fills[0] === 0, `reducedMotion: nothing plays on its own (${a.playing}, ${a.fills[0]})`);
  check(a.play === "Play" && a.playCentred, `a large play button in the middle of the stage (${a.play}, centred ${a.playCentred})`);
  await page.locator('[data-part="play"]').click();
  await page.waitForTimeout(1100);
  const b = await state(page);
  check(b.step === 1 && b.fills[0] === 1 && !b.playing, `a played step fills but never advances by itself (step ${b.step}, ${b.fills[0]})`);
  await ctx.close();

  const r = await open(browser, FIX, { reducedMotion: "reduce" });
  await openCase(r.page, "three");
  await r.page.waitForTimeout(1500);
  const c = await state(r.page);
  check(!c.playing && c.step === 1 && c.fills[0] === 0, `prefers-reduced-motion: no autoplay, no advance (${c.playing}, step ${c.step})`);
  await r.page.keyboard.press("Escape");
  await r.page.waitForTimeout(150);
  await openCase(r.page, "demos");
  const still = await r.page.evaluate(() => getComputedStyle(document.querySelector('[data-part="node"] .origin-top-left')).transform);
  check(/matrix\(/.test(still), `a live demo shows its still frame (${still.slice(0, 40)})`);
  await r.ctx.close();
}

// ---- 5. Keyboard -------------------------------------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "slow");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(100);
  const a = await state(page);
  check(a.step === 2 && a.live === "Step 2 of 3: Download statements as PDF", `Right arrow: next step, announced (${a.step}, ${a.live})`);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(100);
  const b = await state(page);
  check(b.step === 3 && (await isOpen(page)), `Right arrow stops at the last step and never closes (${b.step})`);
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(100);
  check((await state(page)).step === 2, "Left arrow: previous step");
  await page.locator('[data-part="back"]').focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const c = await state(page);
  check(c.step === 1 && c.active === "next", `Back to step 1: Back goes away and focus moves to Next (${c.active})`);

  // Focus trap: Tab and Shift+Tab never leave the dialog.
  let inside = true;
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    inside &&= (await state(page)).inside;
  }
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Shift+Tab");
    inside &&= (await state(page)).inside;
  }
  check(inside, "Tab and Shift+Tab stay inside the dialog");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check(!(await isOpen(page)), "Escape closes");
  const back = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
  check(back === "slow", `focus returns to the trigger (${back})`);
  await ctx.close();
}

// ---- 6. Last step closes -----------------------------------------------------------------------
{
  section("LAST STEP");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "three");
  await page.locator('[data-part="play"]').click(); // pause, so the test drives the steps
  await page.locator('[data-part="next"]').click();
  await page.locator('[data-part="next"]').click();
  const a = await state(page);
  check(a.step === 3 && a.next === "Got it", `the last step's main button says Got it (${a.next})`);
  await page.locator('[data-part="next"]').click();
  await page.waitForTimeout(200);
  check(!(await isOpen(page)), "Got it closes the announcement");
  check((await page.getByTestId("seen").textContent()) === "r-three", "onSeen gets the release");
  check((await page.evaluate(() => document.activeElement?.getAttribute("data-testid"))) === "three", "focus returns to the trigger");
  await page.getByTestId("controlled").click();
  await page.locator(PANEL).waitFor();
  const b = await state(page);
  check(b.step === 1 && b.count === "1 of 2", `a controlled announcement opens at step 1 (${b.count})`);
  await page.locator('[aria-label="Close"]').click();
  await page.waitForTimeout(200);
  check(!(await isOpen(page)) && (await page.evaluate(() => document.activeElement?.getAttribute("data-testid"))) === "controlled", "Close dismisses it; focus returns to the button that opened it");
  await ctx.close();
}

// ---- 7. Layout ---------------------------------------------------------------------------------
{
  section("LAYOUT");
  for (const width of [1440, 390]) {
    const { ctx, page } = await open(browser, FIX, { width, height: width === 390 ? 844 : 900 });
    await openCase(page, "slow");
    await page.locator('[data-part="next"]').click();
    const m = await page.evaluate((sel) => {
      const d = document.querySelector(sel).getBoundingClientRect();
      const st = document.querySelector('[data-part="stage"]');
      const s = st.getBoundingClientRect();
      const back = document.querySelector('[data-part="back"]').getBoundingClientRect();
      const next = document.querySelector('[data-part="next"]').getBoundingClientRect();
      return { w: d.width, h: d.height, top: d.top, sw: s.width, sh: s.height, inset: s.left - d.left, insetTop: s.top - d.top, radius: getComputedStyle(st).borderTopLeftRadius, back, next, vh: innerHeight };
    }, PANEL);
    if (width === 1440) {
      check(m.w === 800, `panel 800 wide (dialog-xl-width) (${m.w})`);
      check(m.next.height === 40 && m.back.top === m.next.top && m.next.right > m.back.right, `footer: Back then Next in a row at the end, 40 high (${m.next.height})`);
    } else {
      check(Math.round(m.h) === m.vh - 32, `at 390 a full-height sheet (${Math.round(m.h)} of ${m.vh})`);
      check(Math.abs(m.back.width - m.next.width) < 1 && m.back.top === m.next.top, `at 390 Back and Next share the width (${m.back.width}, ${m.next.width})`);
    }
    check(m.inset === 16 && m.insetTop === 16, `stage inset 16 from the panel edges (${m.inset}, ${m.insetTop})`);
    // 16:10, or a little shorter when the window would pass dialog-max-height (640): the stage gives way first.
    check(Math.abs(m.sw / m.sh - 1.6) < 0.02 || (m.sw / m.sh > 1.6 && m.h <= 641), `stage is 16:10, or shorter to keep the window within 640 (${(m.sw / m.sh).toFixed(3)}, window ${Math.round(m.h)})`);
    check(m.radius === "12px", `stage radius-lg (12) inside the panel's radius-xl (${m.radius})`);
    const over = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} *`)].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible" && e.closest('[data-part="screen"]') === null).length, PANEL);
    check(over === 0, `nothing overflows at ${width} (${over})`);
    await ctx.close();
  }
}

// ---- 8. Media ----------------------------------------------------------------------------------
{
  section("MEDIA");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "image");
  const img = await page.evaluate((sel) => {
    const d = document.querySelector(sel);
    return { alt: d.querySelector('[data-part="image"]')?.getAttribute("alt"), progress: d.querySelector('[data-part="progress"]') !== null, play: d.querySelector('[data-part="play"]') !== null, count: d.querySelector('[data-part="step"]') !== null };
  }, PANEL);
  check(img.alt?.startsWith("Claims page") && !img.progress && !img.play && !img.count, `one image: alt text, no progress, no play, no step count (${JSON.stringify(img)})`);
  await openCase(page, "video");
  await page.waitForTimeout(1200);
  const v = await page.evaluate((sel) => {
    const el = document.querySelector(`${sel} video`);
    return el && { muted: el.muted, inline: el.playsInline, poster: el.getAttribute("poster"), hidden: el.getAttribute("aria-hidden"), tab: el.tabIndex, time: el.currentTime, fill: Number(document.querySelector('[data-part="segment"]').dataset.fill) };
  }, PANEL);
  check(v && v.muted && v.inline && v.poster === "/announcement/claims-filter.png" && v.hidden === "true" && v.tab === -1, `video: muted, inline, poster, hidden from assistive tech (${JSON.stringify(v)})`);
  check(v && v.time > 0 && Math.abs(v.fill - v.time / 8) < 0.1, `the segment follows the video's time (${v?.time?.toFixed(2)} s, fill ${v?.fill})`);
  await openCase(page, "demos");
  const node = await page.evaluate((sel) => {
    const n = document.querySelector(`${sel} [data-part="node"]`);
    return { hidden: n?.getAttribute("aria-hidden"), inert: n?.hasAttribute("inert") };
  }, PANEL);
  check(node.hidden === "true" && node.inert, `a live demo is aria-hidden and inert (${JSON.stringify(node)})`);
  await ctx.close();
}

// ---- 9. Colours, console, axe --------------------------------------------------------------------
{
  section("THEMES");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIX, { colorScheme });
    await openCase(page, "slow");
    const c = await page.evaluate((sel) => {
      const probe = (t) => {
        const s = document.createElement("span");
        s.style.color = `var(--rssb-${t})`;
        document.body.append(s);
        const v = getComputedStyle(s).color;
        s.remove();
        return v;
      };
      const d = document.querySelector(sel);
      const title = document.getElementById(d.getAttribute("aria-labelledby"));
      return { panel: getComputedStyle(d).backgroundColor === probe("bg-raised").replace("rgb", "rgb"), title: getComputedStyle(title).color === probe("text-primary"), stage: getComputedStyle(d.querySelector('[data-part="stage"]')).backgroundImage.includes("gradient") };
    }, PANEL);
    check(c.title && c.stage, `${colorScheme}: title text-primary, stage gradient (${JSON.stringify(c)})`);
    await ctx.close();
  }
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIX);
// axe on an open announcement (each media kind), light and dark, 1440 and 390.
if (process.env.AXE_PATH && existsSync(process.env.AXE_PATH)) {
  for (const colorScheme of ["light", "dark"])
    for (const width of [1440, 390]) {
      const { ctx, page } = await open(browser, FIX, { width, colorScheme });
      for (const id of ["slow", "demos", "image", "video"]) {
        await openCase(page, id);
        await page.waitForTimeout(300);
        await page.addScriptTag({ path: process.env.AXE_PATH });
        const v = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0]?.target}`));
        check(v.length === 0, `axe open "${id}" ${colorScheme} ${width}: ${v.length} violations`, v);
      }
      await ctx.close();
    }
}

await browser.close();
done("Announcement");
