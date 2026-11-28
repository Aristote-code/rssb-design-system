// Illustration checks, run by npm run test:components (or: npm run test:components -- --only illustrations).
//
// 0. Source: every file in registry/illustrations styles itself with RSSB preset classes only, and
//    draws icons with the RSSB Icon (no <svg>, no image).
// 1. Gallery: every illustration exported from index.ts is on /foundations/illustration, decorative
//    (aria-hidden), 160 x 120, in light and dark, with no console errors.
// 2. Motion in an EmptyState: at rest the lifted card floats and the caret blinks; hovering or
//    focusing the main action makes the accent come alive (transitions run and the choreography
//    keyframes start: pointer glide, icon pop, typing, shake); leaving reverses it.
// 3. Reduced motion: the state still changes, at once, with no transition, no keyframe and no idle
//    animation; the pointer never shows.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { check, done, DOCS, loadPlaywright, noConsoleErrors, open, section } from "./_lib.mjs";

const PAGE = "/foundations/illustration";
const DIR = path.join(DOCS, "registry", "illustrations");

section("SOURCE");
{
  const { lintText } = await import(pathToFileURL(path.join(DOCS, "scripts", "lint-usage.mjs")).href);
  const KEEP = new Set(["colour-literal", "arbitrary-length", "unknown-css-var", "primitive-colour", "preset-class", "chrome-class", "unknown-class", "raw-svg", "icon-import", "icon-size", "icon-unknown-name"]);
  for (const f of readdirSync(DIR).filter((f) => f.endsWith(".tsx"))) {
    const text = readFileSync(path.join(DIR, f), "utf8");
    const findings = lintText(text, f).filter((x) => KEEP.has(x.rule));
    check(findings.length === 0, `registry/illustrations/${f} uses RSSB preset classes and the RSSB Icon only`, findings.map((x) => `${f}:${x.line} ${x.rule} ${x.message}`));
    check(!/<img\b|<svg\b|url\(/.test(text), `registry/illustrations/${f} draws no image or svg of its own`);
  }
}
const index = readFileSync(path.join(DIR, "index.ts"), "utf8");
const names = [...index.matchAll(/from "\.\/([\w-]+)"/g)].map((m) => m[1]);
check(names.length > 0, `index.ts exports ${names.length} illustrations: ${names.join(", ")}`);

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("GALLERY");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, PAGE, { colorScheme });
  const found = await page.evaluate(() =>
    [...document.querySelectorAll('[data-rssb="illustration"]')].map((el) => {
      const r = el.getBoundingClientRect();
      const hiddenUp = el.closest('[aria-hidden="true"]') !== null;
      return { name: el.dataset.illustration, w: r.width, h: r.height, hidden: hiddenUp, icons: el.querySelectorAll('svg[data-icon]').length };
    }),
  );
  for (const n of names) {
    const items = found.filter((f) => f.name === n);
    check(items.length >= 1, `${colorScheme}: ${n} is in the gallery`);
    check(items.every((i) => i.hidden), `${colorScheme}: ${n} is decorative (aria-hidden)`);
    check(items.every((i) => i.w === 160 && i.h === 120), `${colorScheme}: ${n} is 160 x 120`, items.map((i) => `${i.w} x ${i.h}`));
  }
  await ctx.close();
}
await noConsoleErrors(browser, PAGE);

/* The EmptyState example on the page: its illustration's running transitions, and an accent's opacity. */
const probe = (page) =>
  page.evaluate(() => {
    const es = document.querySelector('[data-example="in-empty-state"] [data-rssb="empty-state"]');
    const art = es.querySelector('[data-rssb="illustration"]');
    const all = art.getAnimations({ subtree: true });
    const icon = art.querySelector("svg[data-icon]").parentElement;
    const named = (root) => root.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation).map((a) => a.animationName);
    return {
      keyframes: named(art),
      pageKeyframes: [...document.querySelectorAll('[data-rssb="illustration"]')].flatMap(named),
      pointerOpacity: getComputedStyle(art.querySelector('[data-motion="pointer"]')).opacity,
      transitions: all.filter((a) => a instanceof CSSTransition).length,
      idle: all.filter((a) => !(a instanceof CSSTransition)).length,
      iconOpacity: getComputedStyle(icon).opacity,
    };
  });

section("MOTION");
{
  const { ctx, page } = await open(browser, PAGE);
  const action = page.locator('[data-example="in-empty-state"] [data-slot="actions"] > :last-child');
  await action.scrollIntoViewIfNeeded();
  const rest = await probe(page);
  check(rest.iconOpacity === "0", "at rest the accent icon is hidden");
  check(rest.keyframes.includes("rssb-illus-float"), "at rest the lifted card floats", rest.keyframes);
  check(rest.pageKeyframes.includes("rssb-illus-blink"), "at rest the search caret blinks", rest.pageKeyframes);
  await action.hover();
  await page.waitForTimeout(30);
  const moving = await probe(page);
  check(moving.transitions > 0, `hovering the main action starts the transitions (${moving.transitions})`);
  check(["rssb-illus-glide", "rssb-illus-pop"].every((k) => moving.keyframes.includes(k)), "hovering starts the pointer glide and the icon pop", moving.keyframes);
  await page.waitForTimeout(600);
  check((await probe(page)).iconOpacity === "1", "hovered: the accent icon shows");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  check((await probe(page)).iconOpacity === "0", "on leave the accent icon hides again");
  await action.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(600);
  check((await probe(page)).iconOpacity === "1", "keyboard focus on the main action plays it too");
  // The gallery tile sets active while pointed at: no-results types, shakes and clears.
  const tile = page.locator('[data-example="no-results"] [data-rssb="illustration"]');
  await tile.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  const tb = await tile.boundingBox();
  await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2);
  await page.waitForTimeout(30);
  const story = await tile.evaluate((el) => ({
    active: el.dataset.active,
    keyframes: el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation).map((a) => a.animationName),
  }));
  check(story.active === "true" && ["rssb-illus-type", "rssb-illus-shake"].every((k) => story.keyframes.includes(k)), "pointing at the no-results tile types and shakes the search", story.keyframes);
  await page.waitForTimeout(900);
  const cleared = await tile.evaluate((el) => el.querySelector('[data-motion="type"]').getBoundingClientRect().width);
  check(cleared === 0, `then the query clears (width ${cleared})`);
  await ctx.close();
}

section("EVERY STORY");
/* Point at each gallery tile: its story starts (a transition or a keyframe that is not an idle loop)
   and it settles back on leave. Under reduced motion the same hover starts nothing. */
const story = async (page, id) => {
  const tile = page.locator(`figure [data-example="${id}"]`);
  await tile.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(150);
  const bb = await tile.boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.waitForTimeout(30);
  return tile.evaluate((el) => {
    const art = el.querySelector('[data-rssb="illustration"]');
    const all = art.getAnimations({ subtree: true });
    return {
      active: art.dataset.active === "true",
      moving: all.filter((a) => a.effect.getTiming().iterations !== Infinity).length,
      any: all.length,
    };
  });
};
{
  const { ctx, page } = await open(browser, PAGE);
  for (const id of names) {
    const r = await story(page, id);
    check(r.active && r.moving > 0, `${id}: pointing at it plays its story (${r.moving} animations)`);
  }
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, PAGE, { reducedMotion: "reduce" });
  for (const id of names) {
    const r = await story(page, id);
    check(r.active && r.any === 0, `${id}: reduced motion, nothing moves or loops (${r.any})`);
  }
  await ctx.close();
}

section("REDUCED MOTION");
{
  const { ctx, page } = await open(browser, PAGE, { reducedMotion: "reduce" });
  const action = page.locator('[data-example="in-empty-state"] [data-slot="actions"] > :last-child');
  await action.scrollIntoViewIfNeeded();
  await action.hover();
  await page.waitForTimeout(30);
  const r = await probe(page);
  check(r.transitions === 0, `reduced motion: no transition runs (${r.transitions})`);
  check(r.iconOpacity === "1", "reduced motion: the state changes at once");
  check(r.pointerOpacity === "0" && r.keyframes.length === 0, "reduced motion: no keyframe runs and the pointer never shows", r.keyframes);
  const idle = await page.evaluate(() => [...document.querySelectorAll('[data-rssb="illustration"]')].flatMap((el) => el.getAnimations({ subtree: true })).length);
  check(idle === 0, `reduced motion: no idle animation on the page (${idle})`);
  await ctx.close();
}

await browser.close();
done("illustrations");
