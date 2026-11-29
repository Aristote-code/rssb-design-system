// ID number input checks, run by npm run test:components (or: npm run test:components -- --only id-number-input).
// Fixtures: /components/id-number-input/fixtures. Covers: the kind's label, hint and keyboard
// (inputMode); typing is never blocked or cut (17 digits stay, letters stay until checked); on blur
// the number is cleaned and grouped (1 1990 8 0012345 0 12, 1002 3456, 10467015E); a paste with
// dashes and spaces arrives clean and grouped; the clean number is what the form sends and what
// onValueChange gives; checkIdNumber errors on submit (empty, length with the count, characters);
// sizes 36 / 40 / 48; light and dark; 390; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/id-number-input/fixtures";
section("SOURCE");
await registryUsesPreset("id-number-input");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

for (const scheme of ["light", "dark"]) {
  section(`BEHAVIOUR (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  const nid = page.locator('[data-case="form"] input[data-kind="national-id"]');
  const meta = await nid.evaluate((el) => ({ mode: el.inputMode, label: document.querySelector(`label[for="${el.id}"]`)?.textContent, hint: [...(el.getAttribute("aria-describedby") ?? "").split(" ")].map((i) => document.getElementById(i)?.textContent).join(" "), type: el.type, max: el.maxLength }));
  check(meta.mode === "numeric" && meta.type === "text" && meta.max === -1, `national-id: type text, inputMode numeric, no maxLength (${JSON.stringify(meta)})`);
  check(meta.label.startsWith("National ID number") && /16 digits/.test(meta.hint), `the kind's label and hint (${meta.label} / ${meta.hint})`);
  // Never blocks typing: 17 digits and a letter all go in.
  await nid.click();
  await page.keyboard.type("11990800123450129a");
  check((await nid.inputValue()) === "11990800123450129a", "every key goes in: nothing is cut or swallowed while typing");
  await page.keyboard.press("Tab");
  check((await nid.inputValue()) === "11990800123450129A", `on blur a value with a letter is only cleaned (${await nid.inputValue()})`);
  await nid.fill("");
  await nid.click();
  await page.keyboard.type("1199080012345012");
  await page.keyboard.press("Tab");
  check((await nid.inputValue()) === "1 1990 8 0012345 0 12", `on blur the number shows its printed groups (${await nid.inputValue()})`);
  check((await page.locator('[data-case="form"] [data-part="clean"]').textContent()) === "1199080012345012", "onValueChange gives the clean number");
  // Paste with dashes and spaces.
  await nid.fill("");
  await nid.focus();
  await page.evaluate(() => navigator.clipboard.writeText("1199-0800 1234.5012"));
  await page.keyboard.press(process.platform === "darwin" ? "Meta+V" : "Control+V");
  await page.waitForTimeout(100);
  check((await nid.inputValue()) === "1 1990 8 0012345 0 12", `a paste arrives clean and grouped (${await nid.inputValue()})`);
  // Submit: the form sends the clean number.
  await page.locator('[data-case="form"] button[type="submit"]').click();
  await page.waitForTimeout(100);
  const sent = await page.locator('[data-case="form"]').getAttribute("data-sent");
  check(sent === "1199080012345012", `the form sends the clean number under name (${sent})`);
  check((await nid.getAttribute("aria-invalid")) === null, "a whole number has no error");
  // Errors from checkIdNumber.
  await nid.fill("119908001234501");
  await page.locator('[data-case="form"] button[type="submit"]').click();
  await page.waitForTimeout(100);
  const err = await page.locator('[data-case="form"] [data-rssb="field"] p').filter({ hasText: "must be" }).first().textContent().catch(() => "");
  check(/must be 16 digits\. You entered 15/.test(err) && (await nid.getAttribute("aria-invalid")) === "true", `wrong length: the message with the count, aria-invalid (${err})`);
  await nid.fill("");
  await page.locator('[data-case="form"] button[type="submit"]').click();
  await page.waitForTimeout(100);
  const empty = await page.locator('[data-case="form"]').textContent();
  check(/Enter your National ID number/.test(empty), "empty: \"Enter your National ID number\"");
  // Other kinds.
  const rssb = page.locator('[data-case="rssb"] input');
  check((await rssb.evaluate((e) => e.inputMode)) === "text", "rssb-number: inputMode text (it has a letter)");
  await rssb.fill("10467015e");
  await rssb.blur();
  check((await rssb.inputValue()) === "10467015E", `rssb-number: letter in capitals, no groups (${await rssb.inputValue()})`);
  const emp = page.locator('[data-case="employer"] input');
  check((await emp.inputValue()) === "1002 3456", `employer-number: a default "1002-3456" shows as 1002 3456 (${await emp.inputValue()})`);
  const either = page.locator('[data-case="either"] input');
  await either.fill("1199080012345012");
  await either.blur();
  const a = await either.inputValue();
  await either.fill("10467015e");
  await either.blur();
  const b = await either.inputValue();
  check(a === "1 1990 8 0012345 0 12" && b === "10467015E", `national-id-or-rssb: grouped as a National ID, or an RSSB number once it has a letter (${a} / ${b})`);
  const heights = await page.locator('[data-case="sizes"] [data-rssb="input"]').evaluateAll((els) => els.map((e) => Math.round(e.parentElement.getBoundingClientRect().height)));
  const md = await nid.evaluate((e) => Math.round(e.parentElement.getBoundingClientRect().height));
  check(heights.join() === "36,48" && md === 40, `sizes sm 36, md 40, lg 48 (${heights}, ${md})`);
  const rw = await page.locator('[data-case="rw"] label').first().textContent();
  check(rw.startsWith("Nimero y'indangamuntu"), `translated label (${rw})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
  const p2 = await open(browser, "/components/id-number-input", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/id-number-input");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/id-number-input");
await axe(browser, FIX);

await browser.close();
done("ID number input");
