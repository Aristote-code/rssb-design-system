// Stepper checks, run by npm run test:components (--only stepper).
// Fixtures: /components/stepper/fixtures, one [data-case] per orientation x layout, first and last
// step, links, sections out of order, long French labels and a harness with onStepSelect.
// Checks: nav landmark and ordered list; aria-current on the current step only; statuses and their
// screen-reader words; indicator size and colours; row height 40; links and buttons only on
// complete steps; keyboard and pointer; auto layout at 1440 and 390; no overflow; console; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/stepper/fixtures";
section("SOURCE");
await registryUsesPreset("stepper");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const read = (page, c) =>
  page.evaluate((c) => {
    const nav = document.querySelector(`[data-case="${c}"] [data-rssb="stepper"]`);
    const full = nav.querySelector('[data-layout="full"]');
    const compact = nav.querySelector('[data-layout="compact"]');
    const steps = [...full.querySelectorAll('[data-part="step"]')].map((s) => {
      const ind = s.querySelector('[data-part="indicator"]');
      const r = s.getBoundingClientRect();
      return {
        tag: s.tagName,
        status: s.dataset.status,
        current: s.getAttribute("aria-current"),
        text: s.querySelector('[data-part="label"]').textContent,
        h: r.height,
        bg: getComputedStyle(s).backgroundColor,
        indSize: ind.getBoundingClientRect().width,
        indBg: getComputedStyle(ind).backgroundColor,
        indHidden: ind.getAttribute("aria-hidden"),
        check: Boolean(ind.querySelector('svg[data-icon="status-success"]')),
      };
    });
    return {
      tag: nav.tagName,
      label: nav.getAttribute("aria-label"),
      list: full.tagName,
      fullShown: getComputedStyle(full).display !== "none",
      compactShown: getComputedStyle(compact).display !== "none",
      compactText: compact.textContent,
      segments: [...compact.querySelectorAll('[data-part="segment"]')].map((s) => getComputedStyle(s).backgroundColor),
      steps,
    };
  }, c);
const colour = (page, token, prop = "backgroundColor") =>
  page.evaluate(
    ([t, p]) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style[p === "backgroundColor" ? "backgroundColor" : "color"] = `var(--rssb-${t})`;
      const c = getComputedStyle(d)[p];
      d.remove();
      return c;
    },
    [token, prop],
  );

section("STRUCTURE AND STATUSES");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const primary = await colour(page, "bg-primary");
  const subtle = await colour(page, "bg-primary-subtle");
  const muted = await colour(page, "bg-muted");
  const progress = await colour(page, "bg-progress");
  const v = await read(page, "vertical-full");
  check(v.tag === "NAV" && v.label === "vertical full" && v.list === "OL", `${colorScheme}: a nav named by text.label around an <ol>`);
  check(v.steps.map((s) => s.status).join() === "complete,complete,current,upcoming,upcoming", `${colorScheme}: current=3 gives complete, complete, current, upcoming, upcoming`);
  check(v.steps.filter((s) => s.current === "step").length === 1 && v.steps[2].current === "step", `${colorScheme}: aria-current="step" on the current step only`);
  check(v.steps.every((s) => s.tag === "DIV"), `${colorScheme}: no step is interactive without href or onStepSelect`);
  check(v.steps.every((s) => s.indSize === 24 && s.indHidden === "true"), `${colorScheme}: indicators are 24 and hidden from screen readers`);
  check(v.steps[0].check && v.steps[1].check && !v.steps[2].check, `${colorScheme}: complete steps draw the status-success check, others their number`);
  check(v.steps[2].indBg === primary && v.steps[3].indBg === muted, `${colorScheme}: current indicator bg-primary, upcoming bg-muted`);
  check(v.steps[2].bg === subtle && v.steps[0].bg === "rgba(0, 0, 0, 0)", `${colorScheme}: the current row sits on bg-primary-subtle, others have no fill`);
  check(v.steps[0].text.endsWith(", Completed") && v.steps[4].text.endsWith(", Not started") && !v.steps[2].text.includes(","), `${colorScheme}: complete and upcoming steps say their state; current does not`);
  const plain = await read(page, "first");
  check(plain.steps.every((s) => s.h === 40), `${colorScheme}: vertical rows without a description are 40 tall (${plain.steps.map((s) => s.h).join(",")})`);
  const h = await read(page, "horizontal-full");
  const connectors = await page.$$eval('[data-case="horizontal-full"] [data-part="connector"]', (els) => els.length);
  check(h.steps.length === 5 && connectors === 4 && h.steps.every((s) => s.bg === "rgba(0, 0, 0, 0)"), `${colorScheme}: horizontal: 5 steps, 4 connectors, no row fill`);
  const c = await read(page, "vertical-compact");
  check(!c.fullShown && c.compactShown && c.compactText.startsWith("Step 3 of 5Bank account"), `${colorScheme}: compact shows "Step 3 of 5" and the current label`);
  check(c.segments.length === 5 && c.segments.slice(0, 3).every((s) => s === progress) && c.segments.slice(3).every((s) => s === muted), `${colorScheme}: compact bar: bg-progress up to the current step, bg-muted after`);
  await ctx.close();
}

section("EDGES, LINKS AND STATUS OVERRIDES");
{
  const { ctx, page } = await open(browser, FIX);
  const first = await read(page, "first");
  check(first.steps[0].current === "step" && first.steps.slice(1).every((s) => s.status === "upcoming"), "current=1: first step current, the rest upcoming");
  const last = await read(page, "last");
  check(last.steps[4].current === "step" && last.steps.slice(0, 4).every((s) => s.status === "complete"), "current=5: all before it complete");
  const links = await read(page, "links");
  check(links.steps.map((s) => s.tag).join() === "A,A,DIV,DIV,DIV", "href: only complete steps become links; current and upcoming ignore it");
  const ooo = await read(page, "out-of-order");
  check(ooo.steps.map((s) => s.status).join() === "complete,upcoming,complete,current", "a step's own status overrides the one worked out from current");
  await ctx.close();
}

section("KEYBOARD AND POINTER (onStepSelect)");
{
  const { ctx, page } = await open(browser, FIX);
  const tags = await page.$$eval('[data-case="harness"] [data-part="step"]', (els) => els.map((e) => e.tagName).join());
  check(tags === "BUTTON,BUTTON,BUTTON,DIV,DIV", `complete steps are buttons, current and upcoming are not (${tags})`);
  await page.focus('[data-case="harness"] [data-part="step"]');
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement.querySelector('[data-part="label"]').textContent);
  check(focused.startsWith("Employment"), "Tab moves between complete steps");
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check(ring !== "none", `a focus ring shows on the focused step (outline ${ring})`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  check((await page.getAttribute('[data-case="harness"]', "data-current")) === "2", "Enter on a complete step selects it (current 2)");
  await page.click('[data-case="harness"] [data-reset]');
  await page.focus('[data-case="harness"] [data-part="step"]');
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  check((await page.getAttribute('[data-case="harness"]', "data-current")) === "1", "Space on a complete step selects it (current 1)");
  await page.click('[data-case="harness"] [data-reset]');
  await page.click('[data-case="harness"] [data-part="step"] >> nth=2');
  await page.waitForTimeout(100);
  check((await page.getAttribute('[data-case="harness"]', "data-current")) === "3", "clicking a complete step selects it");
  await page.click('[data-case="harness"] [data-reset]');
  await page.click('[data-case="harness"] [data-part="step"] >> nth=4', { force: true });
  await page.waitForTimeout(100);
  check((await page.getAttribute('[data-case="harness"]', "data-current")) === "4", "clicking an upcoming step does nothing");
  await page.click('[data-case="harness"] [data-orientation-toggle]');
  const htags = await page.$$eval('[data-case="harness"] [data-part="step"]', (els) => els.map((e) => e.tagName).join());
  check(htags === "BUTTON,BUTTON,BUTTON,DIV,DIV", "horizontal: complete steps are buttons too");
  await ctx.close();
}

section("AUTO LAYOUT AND 390");
for (const colorScheme of ["light", "dark"]) {
  {
    const { ctx, page } = await open(browser, FIX, { colorScheme });
    const a = await read(page, "vertical-auto");
    check(a.fullShown && !a.compactShown, `${colorScheme} 1440: auto shows the list`);
    await ctx.close();
  }
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 844, colorScheme });
  const a = await read(page, "horizontal-auto");
  check(!a.fullShown && a.compactShown && a.compactText.startsWith("Step 2 of 5Employment"), `${colorScheme} 390: auto shows "Step 2 of 5"`);
  const long = await read(page, "long");
  check(long.steps.every((s) => s.indSize === 24), `${colorScheme} 390: long French labels wrap, indicators keep 24`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(overflow <= 0, `${colorScheme} 390: no horizontal overflow (${overflow})`);
  await ctx.close();
}

const d5Colour = (page, token, prop = "color") =>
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

section("DOTS (variant=\"dots\")");
{
  const { ctx, page } = await open(browser, FIX);
  const d = await page.locator('[data-case="dots"] nav').evaluate((el) => {
    const steps = [...el.querySelectorAll('[data-part="step"]')];
    return {
      label: el.getAttribute("aria-label"),
      ol: el.querySelector("ol")?.children.length,
      tags: steps.map((s) => s.tagName),
      current: steps.map((s) => s.getAttribute("aria-current")),
      text: steps.map((s) => s.textContent),
      targets: steps.map((s) => [s.getBoundingClientRect().width, s.getBoundingClientRect().height]),
      dots: [...el.querySelectorAll('[data-part="dot"]')].map((x) => [x.getBoundingClientRect().width, x.getBoundingClientRect().height, getComputedStyle(x).backgroundColor]),
    };
  });
  check(d.label === "Dots" && d.ol === 4, "a nav landmark with an ordered list of four", [d.label, d.ol]);
  check(d.tags.every((t) => t === "SPAN"), "without onStepSelect no dot is interactive");
  check(JSON.stringify(d.current) === JSON.stringify([null, "step", null, null]), 'the current dot has aria-current="step"');
  check(d.text[1] === "Your contributions, Step 2 of 4", 'each dot reads its label and position ("Your contributions, Step 2 of 4")', [d.text[1]]);
  check(d.targets.every(([w, h]) => w >= 24 && h === 24), "24 square targets", [JSON.stringify(d.targets)]);
  check(d.dots[1][0] === 24 && d.dots[1][1] === 8 && d.dots[0][0] === 8 && d.dots[0][1] === 8, "the current dot a 24 x 8 bar, the others 8 round", [JSON.stringify(d.dots)]);
  check(d.dots[1][2] === (await d5Colour(page, "bg-primary", "backgroundColor")) && d.dots[0][2] === (await d5Colour(page, "bg-muted-hover", "backgroundColor")), "current bg-primary, others bg-muted-hover");
  const gap = await page.locator('[data-case="dots"] [data-part="dot"]').evaluateAll((els) => els[3].getBoundingClientRect().left - els[2].getBoundingClientRect().right);
  check(gap === 16, "dots 16 apart", [gap]);
  // Pressable.
  const btns = page.locator('[data-case="dots-clickable"] button');
  check((await btns.count()) === 3, "with onStepSelect every dot but the current one is a button", [await btns.count()]);
  const names = await btns.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  check(names[2] === "Stay safe, Step 4 of 4", "each dot button is named by its step and position", [names.join(" | ")]);
  await btns.nth(2).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => ({ out: document.querySelector('[data-case="dots-clickable"] output').textContent, cur: [...document.querySelectorAll('[data-case="dots-clickable"] [data-part="step"]')].findIndex((s) => s.getAttribute("aria-current") === "step") }));
  check(after.out === "4" && after.cur === 3, "Enter on a dot selects its step", [JSON.stringify(after)]);
  await btns.first().hover();
  await page.waitForTimeout(250);
  const hov = await btns.first().locator('[data-part="dot"]').evaluate((el) => getComputedStyle(el).backgroundColor);
  check(hov === (await d5Colour(page, "bg-primary-subtle-pressed", "backgroundColor")), "hover: the dot turns bg-primary-subtle-pressed", [hov]);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/stepper");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/stepper");
await axe(browser, FIX);

await browser.close();
done("Stepper");
