// Time input checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only time-input).
//
// 1. Field wiring: label, hint / error, aria-invalid, required, placeholder HH:MM, clock icon hidden.
// 2. Typed entry: 930, 9h30, 9.30 and 14:30 read and rewritten as HH:MM on blur; value; hidden input.
// 3. Checks on blur: format, a real time, min, max; custom validity; cleared on change.
// 4. Sizes 36 / 40 / 48 and the icon sizes; states; light and dark; 390; console errors; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/time-input/fixtures";
section("SOURCE");
await registryUsesPreset("time-input");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("FIELD WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const q = (c) => document.querySelector(`[data-case="${c}"]`);
    const inp = (c) => q(c).querySelector('input[data-rssb="time-input"]');
    const desc = (el) => (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    return {
      label: document.querySelector(`label[for="${inp("main").id}"]`)?.textContent,
      required: inp("main").required && inp("main").getAttribute("aria-required") === "true",
      ph: inp("main").placeholder + "|" + inp("main").inputMode,
      hint: desc(inp("main")),
      err: desc(inp("error")) + "|" + inp("error").getAttribute("aria-invalid"),
      icon: q("main").querySelector('[data-rssb="field-box"] > span[aria-hidden="true"] svg') !== null,
      disabled: inp("disabled").disabled,
      readonly: inp("readonly").readOnly && q("readonly").querySelector('input[type="hidden"]').value === "10:15",
    };
  });
  check(r.label === "Time of your visit" && r.required, `label wired, required + aria-required (${r.label})`);
  check(r.ph === "HH:MM|numeric", `placeholder HH:MM, inputMode numeric (${r.ph})`);
  check(r.hint.includes("07:00 to 17:00"), "hint in aria-describedby");
  check(r.err.includes("Enter the time of the accident") && r.err.endsWith("|true"), "error in aria-describedby, aria-invalid");
  check(r.icon, "clock icon at the start, aria-hidden");
  check(r.disabled && r.readonly, "disabled input disabled; read-only submits 10:15");
  await ctx.close();
}

section("TYPED ENTRY");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="main"] input[data-rssb="time-input"]');
  for (const [typed, want] of [["930", "09:30"], ["9h30", "09:30"], ["9.30", "09:30"], ["14:30", "14:30"], ["8", "08:00"]]) {
    await inp.fill(typed);
    const v = await page.getByTestId("value").textContent();
    await inp.blur();
    check(v === want && (await inp.inputValue()) === want, `${typed} -> ${want} (value ${v}, box ${await inp.inputValue()})`);
  }
  check((await page.locator('[data-case="main"] input[type="hidden"]').inputValue()) === "08:00", "hidden input submits HH:MM");
  await ctx.close();
}

section("CHECKS");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="main"] input[data-rssb="time-input"]');
  const err = () => page.locator('[data-case="main"] [data-rssb="field-error"]').textContent().catch(() => null);
  await inp.fill("abc");
  check((await err()) === null, "no message while typing");
  await inp.blur();
  check((await err())?.includes("Enter the time as HH:MM"), "format message on blur");
  check((await inp.getAttribute("aria-invalid")) === "true" && (await inp.evaluate((e) => e.validationMessage)).includes("HH:MM"), "aria-invalid and custom validity");
  await inp.fill("25:00");
  check((await err())?.includes("Enter a real time"), "re-checked on change once in error: not a real time");
  await inp.fill("06:30");
  check((await err())?.includes("at or after 07:00"), "before min");
  await inp.fill("18:00");
  check((await err())?.includes("at or before 17:00"), "after max");
  await inp.fill("10:00");
  check((await err()) === null && (await inp.evaluate((e) => e.validationMessage)) === "", "clears as soon as the time is right");
  await ctx.close();
}

section("SIZES AND LOOK");
for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const r = await page.evaluate(() => {
    const h = ["sm", "md", "lg"].map((s) => Math.round(document.querySelector(`[data-case="size-${s}"] [data-rssb="field-box"]`).getBoundingClientRect().height));
    const ic = ["sm", "md", "lg"].map((s) => Math.round(document.querySelector(`[data-case="size-${s}"] [data-rssb="field-box"] svg`).getBoundingClientRect().width));
    const probe = (t, prop) => {
      const s = document.createElement("span");
      s.style[prop] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[prop];
      s.remove();
      return v;
    };
    const ecs = getComputedStyle(document.querySelector('[data-case="error"] [data-rssb="field-box"]'));
    const dcs = getComputedStyle(document.querySelector('[data-case="disabled"] [data-rssb="field-box"]'));
    return { h, ic, err: ecs.borderTopColor === probe("border-error", "borderTopColor"), dis: dcs.backgroundColor === probe("bg-subtle", "backgroundColor") };
  });
  check(r.h.join() === "36,40,48" && r.ic.join() === "16,20,20", `${scheme}: box 36 / 40 / 48, icon 16 / 20 / 20 (${r.h} / ${r.ic})`);
  check(r.err && r.dis, `${scheme}: border-error in error, bg-subtle disabled`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "long French label wraps, no horizontal scroll at 390");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/time-input");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/time-input");
await axe(browser, FIX);

await browser.close();
done("Time input");
