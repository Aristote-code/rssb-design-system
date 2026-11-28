// Tag input checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only tag-input).
//
// 0. Source: registry/ui/tag-input.tsx styles itself with RSSB preset classes only.
// 1. Keyboard: Enter and a comma add; normalize and validate run; a rejected value stays with its
//    error; a duplicate and one over max are refused; Backspace in the empty box focuses the last
//    remove button and removes it there; text left in the box is added on blur.
// 2. Pointer: a remove button removes its Tag; a paste is split.
// 3. ARIA and form: the input is named by the label, the Tags are a named group, hidden inputs.
// 4. Sizes and states: least heights 36/40/48, error and disabled, light and dark, 390.
// 5. No console errors; axe (AXE_PATH).
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/tag-input";
const FIX = "/components/tag-input/fixtures";

section("SOURCE");
await registryUsesPreset("tag-input");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const value = (page) => page.getByTestId("default-value").textContent();
const box = (page) => page.locator('[data-case="default"] input[type="text"]');
const err = (page) => page.evaluate(() => document.querySelector('[data-case="default"] [data-rssb="field-error"]')?.textContent ?? "");

{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIX);
  await box(page).click();
  await page.keyboard.type("Eric@Example.rw");
  await page.keyboard.press("Enter");
  check((await value(page)) === "uwase@example.rw,eric@example.rw" && (await box(page).inputValue()) === "", `Enter adds the value, normalized (${await value(page)})`);
  await page.keyboard.type("not-an-email,");
  await page.waitForTimeout(100);
  check((await box(page).inputValue()) === "not-an-email" && (await err(page)).includes("Enter an email address like uwase@example.rw"), "a comma adds; a rejected value stays in the box with its error");
  const invalid = await box(page).getAttribute("aria-invalid");
  check(invalid === "true", "the rejected value sets aria-invalid");
  await box(page).fill("eric@example.rw");
  await page.keyboard.press("Enter");
  check((await err(page)).includes("already added"), `a duplicate is refused ("${await err(page)}")`);
  await box(page).fill("grace@example.rw");
  await page.keyboard.press("Enter");
  await box(page).fill("jean@example.rw");
  await page.keyboard.press("Enter");
  check((await err(page)).includes("up to 3") && (await value(page)).split(",").length === 3, `max: one more is refused ("${await err(page)}")`);
  await box(page).fill("");
  await page.keyboard.press("Backspace");
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check(focused === "Remove grace@example.rw", `Backspace in the empty box focuses the last remove button (${focused})`);
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(150);
  check((await value(page)) === "uwase@example.rw,eric@example.rw", "Backspace there removes it");
  await box(page).fill("diane@example.rw");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(100);
  check((await value(page)).endsWith("diane@example.rw"), "text left in the box is added when focus leaves");
  await ctx.close();
}

{
  section("POINTER");
  const { ctx, page } = await open(browser, FIX);
  await page.getByRole("button", { name: "Remove uwase@example.rw" }).click();
  await page.waitForTimeout(250);
  const focusIn = await page.evaluate(() => document.activeElement?.closest('[data-case="default"]') !== null && document.activeElement?.tagName === "INPUT");
  check((await value(page)) === "" && focusIn, "a remove button removes its Tag; the last one gone, focus is in the input");
  await box(page).focus();
  await page.evaluate(() => {
    const el = document.querySelector('[data-case="default"] input[type="text"]');
    const dt = new DataTransfer();
    dt.setData("text", "a@example.rw; b@example.rw\nc@example.rw");
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await page.waitForTimeout(150);
  check((await value(page)) === "a@example.rw,b@example.rw,c@example.rw", `a pasted list is split at semicolons and line breaks (${await value(page)})`);
  await ctx.close();
}

{
  section("ARIA AND FORM");
  const { ctx, page } = await open(browser, FIX);
  const a = await page.evaluate(() => {
    const el = document.querySelector('[data-case="default"] input[type="text"]');
    const group = document.querySelector('[data-case="default"] [data-rssb="tag-group"]');
    const fd = [...new FormData(document.querySelector('[data-testid="form"]')).entries()].map(([k, v]) => `${k}=${v}`);
    return { name: document.querySelector(`label[for="${el.id}"]`)?.textContent, group: group?.getAttribute("aria-label"), role: group?.getAttribute("role"), fd };
  });
  check(a.name?.startsWith("Email addresses") && a.role === "group" && a.group === "Added", `the input is named by its label; the Tags are a group named "Added" (${a.group})`);
  check(a.fd.join() === "emails=uwase@example.rw", `hidden inputs send each value (${a.fd})`);
  await ctx.close();
}

{
  section("LAYOUT");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIX, { colorScheme });
    const h = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-size-case]")].map((el) => [el.getAttribute("data-size-case"), Math.round(el.closest('[data-rssb="field-box"]').getBoundingClientRect().height)])));
    check(h.sm === 36 && h.md === 40 && h.lg === 48, `${colorScheme}: least heights sm 36, md 40, lg 48 (${JSON.stringify(h)})`);
    const withTag = await page.evaluate(() => Math.round(document.querySelector('[data-case="default"] [data-rssb="field-box"]').getBoundingClientRect().height));
    check(withTag === 40, `${colorScheme}: an md box with one Tag stays 40 (${withTag})`);
    const s = await page.evaluate(() => ({
      errInvalid: document.querySelector('[data-case="error"] input[type="text"]').getAttribute("aria-invalid"),
      disabled: document.querySelector('[data-case="disabled"] input[type="text"]').disabled,
      removeOff: document.querySelector('[data-case="disabled"] [data-tag-remove]').disabled,
    }));
    check(s.errInvalid === "true" && s.disabled && s.removeOff, `${colorScheme}: error sets aria-invalid; disabled turns off the input and the remove buttons`);
    await ctx.close();
  }
  const m = await open(browser, PAGE, { width: 390, height: 800 });
  const scroll = await m.page.evaluate(() => document.documentElement.scrollWidth);
  check(scroll <= 390, `390: no sideways scroll (${scroll})`);
  await m.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Tag input");
