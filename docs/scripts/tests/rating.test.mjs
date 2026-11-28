// Rating checks, run by npm run test:components (or: npm run test:components -- --only rating).
// Fixtures: /components/rating/fixtures. Covers: a radio group named by the legend, one radio per
// star named "3 stars, Okay"; arrows move and choose; a press chooses; hover previews the fill;
// clearable clears on a second press; stars linear when empty and bold icon-brand when filled;
// targets 36 / 40 / 40 and icons 16 / 20 / 24; read-only is one image "4.5 out of 5 stars" with a
// half star; error and disabled; light and dark; 390; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/rating/fixtures";
section("SOURCE");
await registryUsesPreset("rating");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const fills = (page, c, n = 0) => page.locator(`[data-case="${c}"] [data-rssb="rating"]`).nth(n).locator('[data-part="star"]').evaluateAll((els) => els.map((e) => e.dataset.fill).join(","));

section("INPUT");
{
  const { ctx, page } = await open(browser, FIX);
  const g = page.locator('[data-case="input"] fieldset');
  const legend = await g.locator("legend").textContent();
  const radios = await g.locator('input[type="radio"]').evaluateAll((els) => els.map((e) => e.labels[0].textContent.trim()));
  check(legend === "Service" && radios.length === 5 && radios[2] === "3 stars, Okay", `a fieldset named by the legend; 5 radios, the third "3 stars, Okay" (${radios[2]})`);
  check((await fills(page, "input")) === "full,full,full,empty,empty", "3 chosen: three bold stars, two linear");
  await g.locator('input[value="3"]').focus();
  await page.keyboard.press("ArrowRight");
  check((await g.locator('input:checked').getAttribute("value")) === "4", "ArrowRight moves and chooses 4");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  check((await g.locator('input:checked').getAttribute("value")) === "2", "ArrowLeft twice chooses 2");
  const ring = await g.locator("input:checked").evaluate((el) => getComputedStyle(el).outlineStyle !== "none");
  check(ring, "the focused star shows the focus ring");
  const word = await page.locator('[data-case="input"] [data-part="word"]').textContent();
  check(word === "Poor", `the value word shows beside the stars (${word})`);
  await g.locator('[data-part="item"]').nth(4).click();
  check((await g.locator('input:checked').getAttribute("value")) === "5", "a press on the fifth star chooses 5");
  await g.locator('[data-part="item"]').nth(1).hover();
  check((await fills(page, "input")) === "full,full,empty,empty,empty", "pointing at the second star previews two");
  await page.mouse.move(0, 0);
  check((await fills(page, "input")) === "full,full,full,full,full", "leaving restores the chosen five");
  const c = page.locator('[data-case="clearable"] fieldset');
  await c.locator('[data-part="item"]').nth(2).click();
  await page.mouse.move(0, 0);
  check((await c.locator("input:checked").count()) === 0 && (await fills(page, "clearable")) === "empty,empty,empty,empty,empty", "clearable: the chosen star pressed again clears it");
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`SIZES AND COLOURS (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const sz = await page.locator('[data-case="sizes"] [data-rssb="rating"]').evaluateAll((els) => els.map((e) => [Math.round(e.querySelector('input[type="radio"]').getBoundingClientRect().width) + "x" + Math.round(e.querySelector('input[type="radio"]').getBoundingClientRect().height), e.querySelector("svg").getBoundingClientRect().width].join("/")));
  check(sz.join(" ") === "24x36/16 24x40/20 28x48/24", `targets (width x height) and stars sm 24x36/16, md 24x40/20, lg 28x48/24 (${sz.join(" ")})`);
  const col = await page.locator('[data-case="input"]').evaluate((el) => {
    const probe = (t) => {
      const d = document.createElement("div");
      d.style.color = `var(--rssb-${t})`;
      document.body.append(d);
      const c = getComputedStyle(d).color;
      d.remove();
      return c;
    };
    const full = el.querySelector('[data-fill="full"] [data-variant="bold"]');
    const empty = el.querySelector('[data-fill="empty"] svg');
    return { full: getComputedStyle(full).color, empty: getComputedStyle(empty).color, brand: probe("icon-brand"), def: probe("icon-default") };
  });
  check(col.full === col.brand && col.empty === col.def, `filled bold star icon-brand, empty linear icon-default (${col.full}, ${col.empty})`);
  const ro = await page.locator('[data-case="read-only"] [data-rssb="rating"]').first().evaluate((el) => ({ name: el.querySelector('[role="img"]').getAttribute("aria-label"), fills: [...el.querySelectorAll('[data-part="star"]')].map((s) => s.dataset.fill).join(","), value: el.querySelector('[data-part="value"]').textContent, count: el.querySelector('[data-part="count"]').textContent, radios: el.querySelectorAll("input").length }));
  check(ro.name === "Kibagabaga Hospital: 4.5 out of 5 stars" && ro.fills === "full,full,full,full,half" && ro.value === "4.5" && ro.count === "(128 reviews)" && ro.radios === 0, `read-only: one image named, four and a half stars, figure and count, no radios (${JSON.stringify(ro)})`);
  const err = await page.locator('[data-case="error"] fieldset').evaluate((el) => ({ msg: !!el.querySelector('[data-rssb="field-error"]'), desc: (el.getAttribute("aria-describedby") ?? "").includes(el.querySelector('[data-rssb="field-error"]').id) }));
  check(err.msg && err.desc, "error: the message under the stars, named by the fieldset's aria-describedby");
  const dis = await page.locator('[data-case="disabled"] input').evaluateAll((els) => els.every((e) => e.disabled));
  check(dis, "disabled: every radio disabled");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, Kinyarwanda included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/rating");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/rating");
await axe(browser, FIX);

await browser.close();
done("Rating");
