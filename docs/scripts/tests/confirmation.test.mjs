// Confirmation checks, run by npm run test:components (or: npm run test:components -- --only confirmation).
// Fixtures: /components/confirmation/fixtures. Covers: the success FeaturedIcon (xl, decorative);
// the title as the page's h1 (feature-bold text-primary) and the next steps heading one level
// under it (h2; h3 under titleAs="h2"); the reference panel (bg-subtle in light, bg-page in dark,
// radius-lg) with its label and number; Copy (keyboard and pointer) turns to "Copied" and announces
// it; next steps as a numbered list or a node, in a border-default panel; actions side by side at
// 1440 and stacked full width at 390 with the main action on top; Kinyarwanda at 390; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/confirmation/fixtures";
section("SOURCE");
await registryUsesPreset("confirmation");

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

for (const scheme of ["light", "dark"]) {
  section(`ANATOMY (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const full = await page.locator('[data-case="full"] [data-rssb="confirmation"]').evaluate((el) => {
    const icon = el.querySelector('[data-rssb="featured-icon"]');
    const title = el.querySelector('[data-part="title"]');
    const ref = el.querySelector('[data-part="reference"]');
    const num = el.querySelector('[data-part="number"]');
    const next = el.querySelector('[data-part="next"]');
    return {
      icon: `${icon.dataset.tone} ${Math.round(icon.getBoundingClientRect().width)} ${icon.getAttribute("aria-hidden")}`,
      title: `${title.tagName} ${getComputedStyle(title).fontSize} ${getComputedStyle(title).fontWeight} ${getComputedStyle(title).color}`,
      refBg: getComputedStyle(ref).backgroundColor,
      refRadius: getComputedStyle(ref).borderTopLeftRadius,
      num: `${num.textContent} ${getComputedStyle(num).fontSize} ${num.getAttribute("aria-labelledby") && document.getElementById(num.getAttribute("aria-labelledby")).textContent}`,
      nextH: next.querySelector("h2,h3").tagName,
      nextItems: next.querySelectorAll("ol > li").length,
      nextBorder: `${getComputedStyle(next).borderTopWidth} ${getComputedStyle(next).borderTopColor}`,
      nextAlign: getComputedStyle(next).textAlign,
      headAlign: getComputedStyle(el.querySelector('[data-part="head"]')).textAlign,
      width: Math.round(el.getBoundingClientRect().width),
    };
  });
  check(full.icon === "success 64 true", `success FeaturedIcon xl 64, decorative (${full.icon})`);
  check(full.title === `H1 24px 700 ${await colourOf(page, "text-primary")}`, `title: the h1 in feature-bold text-primary (${full.title})`);
  const subtle = await colourOf(page, scheme === "light" ? "bg-subtle" : "bg-page", "backgroundColor");
  check(full.refBg === subtle && full.refRadius === "12px", `reference panel ${scheme === "light" ? "bg-subtle" : "bg-page"}, radius-lg (${full.refBg})`);
  check(full.num === "CLM-2026-0142 24px Reference number", `the number in feature-bold, named by its label (${full.num})`);
  check(full.nextH === "H2" && full.nextItems === 2, `next steps: an h2 one level under the h1 over a numbered list (${full.nextH}, ${full.nextItems})`);
  check(full.nextBorder === `1px ${await colourOf(page, "border-default", "borderTopColor")}` && full.nextAlign === "start" && full.headAlign === "center", "next steps left-aligned in a border-default panel; the head centred");
  check(full.width <= 640, `at most measure-narrow wide (${full.width})`);
  const node = await page.locator('[data-case="node"]').evaluate((el) => ({ h: el.querySelector('[data-part="next"] h3')?.tagName, own: el.querySelector('[data-part="next"] p')?.textContent }));
  check(node.h === "H3" && node.own === "Your own content", "titleAs h2: next steps heading h3; a node is drawn as given");
  const min = await page.locator('[data-case="minimal"]').evaluate((el) => ({ ref: !!el.querySelector('[data-part="reference"]'), next: !!el.querySelector('[data-part="next"]'), actions: !!el.querySelector('[data-part="actions"]') }));
  check(!min.ref && !min.next && !min.actions, "minimal: no reference, steps or actions are drawn when not given");
  // Actions side by side, the main (last) one at the end.
  const acts = await page.locator('[data-case="full"] [data-part="actions"] button').evaluateAll((bs) => bs.map((b) => ({ t: b.textContent, x: Math.round(b.getBoundingClientRect().left), y: Math.round(b.getBoundingClientRect().top) })));
  check(acts.length === 2 && acts[0].y === acts[1].y && acts[0].x < acts[1].x, `1440: actions side by side, main action last (${JSON.stringify(acts)})`);
  await ctx.close();
}

section("COPY (keyboard and pointer)");
{
  const { ctx, page } = await open(browser, FIX);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  const copy = page.locator('[data-case="full"] [data-part="copy"]');
  await copy.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const after = await copy.textContent();
  const status = await page.locator('[data-case="full"] [role="status"]').textContent();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  check(after === "Copied" && /copied/.test(status) && clip === "CLM-2026-0142", `Enter copies the reference; the Button reads Copied and it is announced (${after}, ${status}, ${clip})`);
  await page.waitForTimeout(2200);
  check((await copy.textContent()) === "Copy", "back to Copy after two seconds");
  await copy.click();
  await page.waitForTimeout(150);
  check((await copy.textContent()) === "Copied", "a click copies too");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 with long Kinyarwanda (${over})`);
  const acts = await page.locator('[data-case="full"] [data-part="actions"] button').evaluateAll((bs) => bs.map((b) => ({ t: b.textContent, y: Math.round(b.getBoundingClientRect().top), w: Math.round(b.getBoundingClientRect().width) })));
  const wrap = await page.locator('[data-case="full"] [data-part="actions"]').evaluate((e) => Math.round(e.getBoundingClientRect().width));
  check(acts[1].y < acts[0].y && acts.every((a) => a.w === wrap), `stacked full width, the main action on top (${JSON.stringify(acts)})`);
  const rw = await page.locator('[data-case="rw"] [data-part="reference"] p').first().textContent();
  check(rw === "Nimero y'ikirego", `translated reference label (${rw})`);
  await ctx.close();
  const p2 = await open(browser, "/components/confirmation", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/confirmation");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/confirmation");
await axe(browser, FIX);

await browser.close();
done("Confirmation");
