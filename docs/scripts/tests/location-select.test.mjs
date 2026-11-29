// Location select checks, run by npm run test:components (or: npm run test:components -- --only location-select).
// Fixtures: /components/location-select/fixtures. Covers: a fieldset named by its legend with a
// Select (province) and four Comboboxes; each level below disabled with "Choose a ... first" until
// its parent is chosen (keyboard: Enter / typing / Enter; pointer: a click on an option); choosing
// a parent enables the child with the places inside it and empties the levels under a change; the
// values sent under name-<level>; two to a row from 640, one below; the error with the level in
// error; Kinyarwanda province names; light and dark; 390; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/location-select/fixtures";
section("SOURCE");
await registryUsesPreset("location-select");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const levels = (page, k) =>
  page.locator(`[data-case="${k}"] [data-level]`).evaluateAll((els) =>
    els.map((el) => {
      const field = el.closest('[data-rssb="field"]') ?? el.parentElement;
      return {
        level: el.dataset.level,
        disabled: el.disabled || el.getAttribute("aria-disabled") === "true" || el.hasAttribute("data-disabled"),
        hint: [...(el.getAttribute("aria-describedby") ?? "").split(" ")].map((i) => document.getElementById(i)?.textContent ?? "").join(" ").trim(),
        value: el.tagName === "INPUT" ? el.value : el.textContent,
        invalid: el.getAttribute("aria-invalid"),
        top: (() => {
          let n = el;
          while (n.parentElement && !n.parentElement.classList.contains("grid")) n = n.parentElement;
          return Math.round(n.getBoundingClientRect().top);
        })(),
      };
    }),
  );
const choose = async (page, k, level, typed) => {
  const box = page.locator(`[data-case="${k}"] input[data-level="${level}"]`);
  await box.focus();
  await page.keyboard.type(typed);
  await page.waitForTimeout(150);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
};

for (const scheme of ["light", "dark"]) {
  section(`CASCADE (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const fs = await page.locator('[data-case="empty"] [data-component="location-select"]').evaluate((el) => ({ tag: el.tagName, legend: el.querySelector("legend")?.textContent }));
  check(fs.tag === "FIELDSET" && fs.legend.startsWith("Where do you live?"), `a fieldset named by its legend (${fs.legend})`);
  let l = await levels(page, "empty");
  check(l.map((x) => x.level).join() === "province,district,sector,cell,village", `five levels in order (${l.map((x) => x.level)})`);
  check(!l[0].disabled && l.slice(1).every((x) => x.disabled), "only the province is enabled at first");
  check(l[1].hint === "Choose a province first" && l[4].hint === "Choose a cell first", `waiting levels say which to choose first (${l[1].hint})`);
  // Pointer: the province Select.
  await page.locator('[data-case="empty"] [data-level="province"]').click();
  await page.getByRole("option", { name: "City of Kigali" }).click();
  await page.waitForTimeout(150);
  l = await levels(page, "empty");
  check(!l[1].disabled && l[2].disabled, "choosing the province enables the district only");
  // Keyboard: the comboboxes.
  await choose(page, "empty", "district", "Gasa");
  await choose(page, "empty", "sector", "Kimir");
  await choose(page, "empty", "cell", "Bib");
  await choose(page, "empty", "village", "Imena");
  l = await levels(page, "empty");
  check(l.map((x) => x.value).join() === "City of Kigali,Gasabo,Kimironko,Bibare,Imena", `keyboard: typing and Enter choose each level (${l.map((x) => x.value)})`);
  const sent = await page.locator('[data-case="empty"] form, [data-case="empty"]').first().evaluate((f) => Object.fromEntries([...new FormData(f)].filter(([k]) => k.startsWith("home-"))));
  check(sent["home-province"] === "kigali" && sent["home-district"] === "gasabo" && sent["home-village"] === "imena", `each level is sent under name-<level> (${JSON.stringify(sent)})`);
  // Changing the district empties every level under it.
  const district = page.locator('[data-case="empty"] input[data-level="district"]');
  await district.fill("");
  await choose(page, "empty", "district", "Kicuk");
  l = await levels(page, "empty");
  const out = JSON.parse(await page.locator('[data-case="empty"] [data-part="value"]').textContent());
  check(l[1].value === "Kicukiro" && l[2].value === "" && l[3].disabled && l[4].disabled && !out.sector && !out.cell && !out.village, `a new district empties the sector, cell and village (${JSON.stringify(out)})`);
  // Layout: two to a row from 640.
  const f = await levels(page, "filled");
  check(f[0].top === f[1].top && f[2].top === f[3].top && f[4].top > f[2].top, "two to a row from 640: province beside district, sector beside cell");
  check(f.map((x) => x.value).join() === "City of Kigali,Gasabo,Kimironko,Bibare,Imena", "defaultValue fills every level");
  const e = await levels(page, "error");
  const msg = await page.locator('[data-case="error"]').textContent();
  check(e.length === 3 && e[2].invalid === "true" && e[1].invalid !== "true" && /Choose the sector of the workplace/.test(msg), `depth sector: three levels, the sector marked invalid, the group's error shown (${e.map((x) => x.invalid)})`);
  const rw = await levels(page, "rw");
  check(rw[0].value === "Intara y'Amajyaruguru" && rw.length === 2, `language rw: the province's Kinyarwanda name; depth district (${rw[0].value})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const f = await levels(page, "filled");
  check(f.every((x, i) => i === 0 || x.top > f[i - 1].top), "one level per row below 640");
  await ctx.close();
  const p2 = await open(browser, "/components/location-select", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/location-select");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/location-select");
await axe(browser, FIX);

await browser.close();
done("Location select");
