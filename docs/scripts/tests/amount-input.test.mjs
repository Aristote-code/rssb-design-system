// Amount input checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only amount-input).
//
// 1. Field wiring: label, hint / error via aria-describedby, aria-invalid, required, inputMode.
// 2. Typing: thousands grouped as typed, caret kept after its digit, paste keeps the digits, number value, hidden input.
// 3. Limits checked on blur, custom validity, cleared on change.
// 4. Sizes 36 / 40 / 48, right-aligned tabular figures, currency at the start, states, light and dark.
// 5. Decimals and French separators; 390 without horizontal scroll; console errors; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/amount-input/fixtures";
section("SOURCE");
await registryUsesPreset("amount-input");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("FIELD WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const q = (c) => document.querySelector(`[data-case="${c}"]`);
    const inp = (c) => q(c).querySelector('input[data-rssb="amount-input"]');
    const desc = (el) => (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    return {
      label: document.querySelector(`label[for="${inp("main").id}"]`)?.textContent,
      required: inp("main").required && inp("main").getAttribute("aria-required") === "true",
      mode: inp("main").inputMode + "|" + inp("main").type + "|" + inp("decimals").inputMode,
      hint: desc(inp("main")),
      err: desc(inp("error")) + "|" + inp("error").getAttribute("aria-invalid"),
      currency: q("main").querySelector('[data-part="currency"]').getAttribute("aria-hidden"),
      disabled: inp("disabled").disabled,
      readonly: inp("readonly").readOnly && inp("readonly").value === "1,250,000",
      hidden: q("readonly").querySelector('input[type="hidden"][name="approved"]')?.value,
    };
  });
  check(r.label === "Monthly saving in RWF" && r.required, `label wired, required + aria-required (${r.label})`);
  check(r.mode === "numeric|text|decimal", `inputMode numeric (decimal with decimals 2), type text (${r.mode})`);
  check(r.hint.includes("From RWF 1,000"), "hint in aria-describedby");
  check(r.err.includes("Enter the amount on the medical invoice") && r.err.endsWith("|true"), "error in aria-describedby, aria-invalid");
  check(r.currency === "true", "currency is aria-hidden (the label says it)");
  check(r.disabled && r.readonly, "disabled input disabled; read-only shows 1,250,000");
  check(r.hidden === "1250000", `hidden input submits the plain number (${r.hidden})`);
  await ctx.close();
}

section("TYPING");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="main"] input[data-rssb="amount-input"]');
  await inp.click();
  await page.keyboard.type("1250000");
  check((await inp.inputValue()) === "1,250,000" && (await page.getByTestId("value").textContent()) === "1250000", `grouped as typed, value is a number (${await inp.inputValue()})`);
  // Caret after the "2": typing 9 there gives 1,295,0000 -> 12,950,000.
  await inp.evaluate((el) => el.setSelectionRange(3, 3));
  await page.keyboard.type("9");
  const caret = await inp.evaluate((el) => [el.value, el.selectionStart]);
  check(caret[0] === "12,950,000" && caret[1] === 4, `caret stays after the digit typed (${caret})`);
  await page.keyboard.press("Backspace");
  check((await inp.inputValue()) === "1,250,000", "backspace removes the digit and regroups");
  await inp.fill("");
  check((await page.getByTestId("value").textContent()) === "null", "an empty box is null");
  await inp.evaluate((el) => {
    el.focus();
    const dt = new DataTransfer();
    dt.setData("text/plain", "RWF 25 000");
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await page.keyboard.insertText("RWF 25 000");
  check((await inp.inputValue()) === "25,000", `pasted text keeps its digits (${await inp.inputValue()})`);
  await inp.fill("abc");
  check((await inp.inputValue()) === "", "letters are not kept");
  const fd = await page.evaluate(() => Object.fromEntries(new FormData(document.querySelector('[data-testid="form"]'))));
  check(fd.saving === "" && fd.disabledAmount === undefined && fd.approved === "1250000", `form data: plain numbers, disabled not submitted (${JSON.stringify(fd)})`);
  await ctx.close();
}

section("LIMITS");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="main"] input[data-rssb="amount-input"]');
  const err = () => page.locator('[data-case="main"] [data-rssb="field-error"]').textContent().catch(() => null);
  await inp.fill("500");
  check((await err()) === null, "no message while typing");
  await inp.blur();
  check((await err())?.includes("Enter an amount of RWF 1,000 or more"), `below min on blur (${await err()})`);
  check((await inp.evaluate((e) => e.validationMessage)).includes("RWF 1,000") && (await inp.getAttribute("aria-invalid")) === "true", "custom validity and aria-invalid set");
  await inp.fill("6000000");
  check((await err())?.includes("RWF 5,000,000 or less"), "re-checked on change once in error: above max");
  await inp.fill("25000");
  check((await err()) === null && (await inp.evaluate((e) => e.validationMessage)) === "", "clears as soon as the amount is right");
  await ctx.close();
}

section("SIZES AND LOOK");
for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const r = await page.evaluate(() => {
    const h = ["sm", "md", "lg"].map((s) => Math.round(document.querySelector(`[data-case="size-${s}"] [data-rssb="field-box"]`).getBoundingClientRect().height));
    const inp = document.querySelector('[data-case="size-md"] input[data-rssb="amount-input"]');
    const cs = getComputedStyle(inp);
    const box = document.querySelector('[data-case="size-md"] [data-rssb="field-box"]').getBoundingClientRect();
    const cur = document.querySelector('[data-case="size-md"] [data-part="currency"]').getBoundingClientRect();
    const probe = (t, prop) => {
      const s = document.createElement("span");
      s.style[prop] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[prop];
      s.remove();
      return v;
    };
    const bcs = getComputedStyle(document.querySelector('[data-case="size-md"] [data-rssb="field-box"]'));
    const ecs = getComputedStyle(document.querySelector('[data-case="error"] [data-rssb="field-box"]'));
    return {
      h,
      align: cs.textAlign,
      tnum: cs.fontVariantNumeric,
      start: Math.round(cur.left - box.left),
      bg: bcs.backgroundColor === probe("bg-surface", "backgroundColor") && bcs.borderTopColor === probe("border-soft", "borderTopColor"),
      err: ecs.borderTopColor === probe("border-error", "borderTopColor"),
    };
  });
  check(r.h.join() === "36,40,48", `${scheme}: box heights 36 / 40 / 48 (${r.h})`);
  check(r.align === "end" && r.tnum.includes("tabular-nums"), `${scheme}: figures right-aligned, tabular (${r.align}, ${r.tnum})`);
  check(r.start === 12, `${scheme}: currency 12 from the box edge (${r.start})`);
  check(r.bg && r.err, `${scheme}: bg-surface + border-soft at rest, border-error in error`);
  await ctx.close();
}

section("DECIMALS, FRENCH, 390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const usd = page.locator('[data-case="decimals"] input[data-rssb="amount-input"]');
  await usd.click();
  await page.keyboard.type("1234.567");
  check((await usd.inputValue()) === "1,234.56", `two decimals at most (${await usd.inputValue()})`);
  await usd.blur();
  await usd.fill("12.5");
  await usd.blur();
  check((await usd.inputValue()) === "12.50" && (await page.locator('[data-case="decimals"] input[type="hidden"]').inputValue()) === "12.50", "rewritten with two decimals on blur; submitted as 12.50");
  const fr = await page.evaluate(() => ({ v: document.querySelector('[data-case="fr"] input[data-rssb="amount-input"]').value, overflow: document.documentElement.scrollWidth <= innerWidth }));
  check(fr.v === "1 250 000" && fr.overflow, `French narrow-space groups, long label wraps, no horizontal scroll (${JSON.stringify(fr.v)})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/amount-input");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/amount-input");
await axe(browser, FIX);

await browser.close();
done("Amount input");
