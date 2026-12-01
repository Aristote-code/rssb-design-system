// Phone input checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only phone-input).
//
// 1. Field wiring: label, hint / error, aria-invalid, required, type tel, the country button's name.
// 2. Typing: grouped per country, leading 0 dropped, caret kept, international value, pasted +254 picks Kenya.
// 3. Country list (Radix Select): keyboard opens, arrows move, Enter chooses, focus back to the number; pointer.
// 4. Length checked on blur, cleared on change; sizes 36 / 40 / 48; states; light and dark.
// 5. 390 without horizontal scroll; French name; console errors; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/phone-input/fixtures";
const LIST = '[data-rssb="phone-input-countries"]';
section("SOURCE");
await registryUsesPreset("phone-input");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("FIELD WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const q = (c) => document.querySelector(`[data-case="${c}"]`);
    const inp = (c) => q(c).querySelector('input[data-rssb="phone-input"]');
    const desc = (el) => (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    return {
      label: document.querySelector(`label[for="${inp("main").id}"]`)?.textContent,
      required: inp("main").required && inp("main").getAttribute("aria-required") === "true",
      type: inp("main").type + "|" + inp("main").inputMode + "|" + inp("main").autocomplete,
      hint: desc(inp("main")),
      err: desc(inp("error")) + "|" + inp("error").getAttribute("aria-invalid"),
      btn: q("main").querySelector('[data-part="country"]').getAttribute("aria-label") + "|" + q("main").querySelector('[data-part="country"]').getAttribute("role"),
      kenya: inp("kenya").value + "|" + q("kenya").querySelector('[data-part="country"]').textContent,
      disabled: inp("disabled").disabled && q("disabled").querySelector('button[data-part="country"]') === null,
      readonly: inp("readonly").readOnly && q("readonly").querySelector('[data-part="country"]').tagName === "SPAN" && q("readonly").querySelector('[data-part="country"]').textContent.includes("Country code: Rwanda +250"),
      hidden: q("readonly").querySelector('input[type="hidden"]').value,
    };
  });
  check(r.label === "Mobile number" && r.required, `label wired, required + aria-required (${r.label})`);
  check(r.type === "tel|tel|tel-national", `type tel, inputMode tel, autocomplete tel-national (${r.type})`);
  check(r.hint.includes("SMS"), "hint in aria-describedby");
  check(r.err.includes("Enter your mobile number") && r.err.endsWith("|true"), "error in aria-describedby, aria-invalid");
  check(r.btn === "Country code: Rwanda +250|combobox", `country button named, role combobox (${r.btn})`);
  check(r.kenya === "712 345 678|+254", `defaultValue +254... picks Kenya, grouped (${r.kenya})`);
  check(r.disabled && r.readonly, "disabled: no country button; read-only: code as text with its name");
  check(r.hidden === "+250252123456", `hidden input submits the international number (${r.hidden})`);
  await ctx.close();
}

section("TYPING");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="main"] input[data-rssb="phone-input"]');
  await inp.click();
  await page.keyboard.type("0788123456");
  check((await inp.inputValue()) === "788 123 456" && (await page.getByTestId("value").textContent()) === "+250788123456", `leading 0 dropped, grouped 3-3-3, value international (${await inp.inputValue()})`);
  await inp.evaluate((el) => el.setSelectionRange(5, 5));
  await page.keyboard.press("Backspace");
  const c = await inp.evaluate((el) => [el.value, el.selectionStart]);
  check(c[0] === "788 234 56" && c[1] === 3, `backspace regroups, caret stays after the digit before it (${c})`);
  await inp.fill("");
  await page.keyboard.insertText("+254 712 345 678");
  check((await inp.inputValue()) === "712 345 678" && (await page.getByTestId("country").textContent()) === "KE" && (await page.getByTestId("value").textContent()) === "+254712345678", "pasted +254 number picks Kenya");
  await inp.fill("");
  await page.keyboard.insertText("00250788000111");
  check((await page.getByTestId("country").textContent()) === "RW" && (await inp.inputValue()) === "788 000 111", "00250 prefix picks Rwanda");
  await ctx.close();
}

section("COUNTRY LIST");
{
  const { ctx, page } = await open(browser, FIX);
  const btn = page.locator('[data-case="main"] [data-part="country"]');
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.locator(LIST).waitFor();
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => {
    const l = document.querySelector('[data-rssb="phone-input-countries"]');
    return { role: l.querySelector('[role="listbox"]') ? "listbox" : l.getAttribute("role"), label: l.getAttribute("aria-label"), count: l.querySelectorAll('[role="option"]').length, selected: l.querySelector('[aria-selected="true"]')?.textContent };
  });
  check(r.count === 12 && r.selected?.startsWith("Rwanda"), `list of 12 countries, Rwanda selected (${r.count}, ${r.selected})`);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(80);
  const hl = await page.evaluate(() => document.querySelector('[data-rssb="phone-input-countries"] [data-highlighted]')?.dataset.code);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => ({ country: document.querySelector('[data-testid="country"]').textContent, focus: document.activeElement?.getAttribute("data-rssb"), code: document.querySelector('[data-case="main"] [data-part="country"]').textContent }));
  const want = { BI: ["BI", "+257"], CD: ["CD", "+243"] }[hl] ?? [];
  check(hl !== "RW" && after.country === want[0] && after.code === want[1] && after.focus === "phone-input", `arrows move off Rwanda, Enter chooses ${hl}, focus back on the number (${JSON.stringify(after)})`);
  await btn.click();
  await page.locator(LIST).waitFor();
  const box = await page.evaluate(() => {
    const l = document.querySelector('[data-rssb="phone-input-countries"]').getBoundingClientRect();
    const b = document.querySelector('[data-case="main"] [data-rssb="field-box"]').getBoundingClientRect();
    return { gap: Math.round(l.top - b.bottom), left: Math.round(l.left - b.left) };
  });
  check(box.gap === 4 && Math.abs(box.left) <= 1, `list 4 under the box, lined up with its start (${JSON.stringify(box)})`);
  await page.locator(`${LIST} [role="option"]`, { hasText: "Uganda" }).click();
  await page.waitForTimeout(150);
  check((await page.getByTestId("country").textContent()) === "UG", "a click chooses a country");
  // The list's rows and its search box (12 countries: more than 10).
  await btn.click();
  await page.locator(LIST).waitFor();
  await page.waitForTimeout(150);
  const rows = await page.evaluate(() => {
    const l = document.querySelector('[data-rssb="phone-input-countries"]');
    const row = l.querySelector('[role="option"][data-code="KE"]');
    const parts = [...row.children].map((c) => c.dataset.rssb ?? c.dataset.part ?? c.textContent);
    const dial = row.querySelector('[data-part="dial"]');
    const probe = document.createElement("span");
    probe.style.cssText = "transition:none;color:var(--rssb-text-muted)";
    document.body.append(probe);
    const muted = getComputedStyle(probe).color;
    probe.remove();
    const chosen = l.querySelector('[aria-selected="true"]');
    return {
      parts,
      dialEnd: Math.round(row.getBoundingClientRect().right - dial.getBoundingClientRect().right),
      dialMuted: getComputedStyle(dial).color === muted,
      tnum: getComputedStyle(dial).fontVariantNumeric,
      tick: chosen?.querySelector('[data-part="indicator"] svg') !== null && chosen?.dataset.code === "UG",
      search: document.activeElement?.getAttribute("data-part"),
      searchName: l.querySelector('[data-part="search-input"]')?.getAttribute("aria-label"),
    };
  });
  check(JSON.stringify(rows.parts) === JSON.stringify(["flag", "Kenya", "dial", "indicator"]) && rows.dialMuted && rows.tnum.includes("tabular-nums"), `a row reads flag, country name, the code at the end in text-muted, tabular (${JSON.stringify(rows)})`);
  check(rows.tick, "the chosen row keeps its tick");
  check(rows.search === "search-input" && rows.searchName === "Search countries", `more than 10 countries: the list opens on a search box (${rows.search})`);
  await page.keyboard.type("ken");
  await page.waitForTimeout(120);
  const filtered = await page.evaluate(() => [...document.querySelectorAll('[data-rssb="phone-input-countries"] [role="option"]')].map((o) => o.dataset.code));
  check(filtered.join() === "KE", `typing "ken" leaves Kenya (${filtered.join()})`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(250);
  check((await page.getByTestId("country").textContent()) === "KE", "Enter on the search box chooses the highlighted match");
  await btn.click();
  await page.locator(LIST).waitFor();
  await page.keyboard.type("+256");
  await page.waitForTimeout(120);
  const byDial = await page.evaluate(() => [...document.querySelectorAll('[data-rssb="phone-input-countries"] [role="option"]')].map((o) => o.dataset.code));
  check(byDial.join() === "UG", `a calling code finds its country (${byDial.join()})`);
  await page.keyboard.type("9");
  await page.waitForTimeout(120);
  const none = await page.evaluate(() => document.querySelector('[data-rssb="phone-input-countries"] [data-part="empty"]')?.textContent);
  check(/No country matches/.test(none ?? ""), `no match says so (${none})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  await btn.click();
  await page.locator(LIST).waitFor();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.locator(LIST).count()) === 0 && (await page.evaluate(() => document.activeElement?.getAttribute("data-part"))) === "country", "Escape closes, focus back on the button");
  await ctx.close();
}

section("SHORT LIST (10 OR FEWER: NO SEARCH, TYPING JUMPS)");
{
  const { ctx, page } = await open(browser, FIX);
  const btn = page.locator('[data-case="short"] [data-part="country"]');
  await btn.focus();
  await page.keyboard.press("ArrowDown");
  await page.locator(LIST).waitFor();
  await page.waitForTimeout(150);
  const r = await page.evaluate(() => ({ search: !!document.querySelector('[data-rssb="phone-input-countries"] [data-part="search-input"]'), focus: document.activeElement?.getAttribute("role"), count: document.querySelectorAll('[data-rssb="phone-input-countries"] [role="option"]').length }));
  check(!r.search && r.focus === "listbox" && r.count === 6, `six countries: no search box, the list takes focus (${JSON.stringify(r)})`);
  await page.keyboard.type("u");
  await page.waitForTimeout(80);
  const jumped = await page.evaluate(() => document.querySelector('[data-rssb="phone-input-countries"] [data-highlighted]')?.dataset.code);
  await page.keyboard.press("End");
  const end = await page.evaluate(() => document.querySelector('[data-rssb="phone-input-countries"] [data-highlighted]')?.dataset.code);
  await page.keyboard.press("Home");
  const home = await page.evaluate(() => document.querySelector('[data-rssb="phone-input-countries"] [data-highlighted]')?.dataset.code);
  check(jumped === "UG" && end === "UG" && home === "RW", `typing jumps (u: ${jumped}), End (${end}) and Home (${home}) move`);
  await page.keyboard.type("k");
  await page.keyboard.press(" ");
  await page.waitForTimeout(250);
  const chosen = await page.evaluate(() => document.querySelector('[data-case="short"] [data-part="country"]').textContent);
  check(chosen === "+254", `Space chooses the highlighted country (${chosen})`);
  await ctx.close();
}

section("FLAG AND DIVIDER");
for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const r = await page.evaluate(() => {
    const probe = (t) => {
      const s = document.createElement("span");
      s.style.cssText = `transition:none;color:var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s).color;
      s.remove();
      return v;
    };
    const soft = probe("border-soft");
    const softDisabled = probe("border-soft-disabled");
    const anatomy = (sel) => {
      const b = document.querySelector(`${sel} [data-part="country"]`);
      const flag = b.querySelector('[data-rssb="flag"]');
      const spans = [...b.querySelectorAll(":scope > span[aria-hidden]")].filter((s) => !s.classList.contains("absolute"));
      const code = spans.find((s) => s.textContent.startsWith("+"));
      const chev = b.querySelector("svg[data-icon]")?.closest("span");
      const f = flag.getBoundingClientRect(), c = code.getBoundingClientRect();
      return { flag: Math.round(f.width), flagToCode: Math.round(c.left - f.right), codeToChev: chev ? Math.round(chev.getBoundingClientRect().left - c.right) : null, fallback: flag.hasAttribute("data-fallback") ? flag.textContent : null };
    };
    const divider = (sel) => {
      const b = document.querySelector(`${sel} [data-part="country"]`);
      const box = document.querySelector(`${sel} [data-rssb="field-box"]`);
      const cs = getComputedStyle(b);
      const bb = b.getBoundingClientRect(), xb = box.getBoundingClientRect();
      const bw = parseFloat(getComputedStyle(box).borderTopWidth);
      return { w: cs.borderRightWidth, colour: cs.borderRightColor, top: Math.round(bb.top - xb.top - bw), bottom: Math.round(xb.bottom - bw - bb.bottom) };
    };
    return {
      soft, softDisabled,
      main: anatomy('[data-case="main"]'),
      noFlag: anatomy('[data-case="no-flag"]'),
      sizes: ["sm", "md", "lg"].map((s) => divider(`[data-case="size-${s}"]`)),
      disabled: divider('[data-case="disabled"]'),
      readonly: divider('[data-case="readonly"]'),
    };
  });
  check(r.main.flag === 20 && r.main.flagToCode === 8 && r.main.codeToChev === 4, `${scheme}: the button reads flag 20, 8, the code, 4, chevron (${JSON.stringify(r.main)})`);
  check(r.noFlag.fallback === "GH" && r.noFlag.flag === 20, `${scheme}: a country with no drawing shows its two letters in the flag's space (${JSON.stringify(r.noFlag)})`);
  const full = (d) => d.w === "1px" && d.top === 0 && d.bottom === 0;
  check(r.sizes.every((d) => full(d) && d.colour === r.soft), `${scheme}: sm, md, lg: a 1 pixel border-soft divider spanning the box inside its border (${JSON.stringify(r.sizes)})`);
  check(full(r.disabled) && r.disabled.colour === r.softDisabled, `${scheme}: disabled: the divider in border-soft-disabled, full height (${JSON.stringify(r.disabled)})`);
  check(full(r.readonly) && r.readonly.colour === r.soft, `${scheme}: read-only: the divider in border-soft, full height (${JSON.stringify(r.readonly)})`);
  await ctx.close();
}

section("LENGTH");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="main"] input[data-rssb="phone-input"]');
  const err = () => page.locator('[data-case="main"] [data-rssb="field-error"]').textContent().catch(() => null);
  await inp.fill("78812");
  check((await err()) === null, "no message while typing");
  await inp.blur();
  check((await err())?.includes("9 digits after +250, like 788 123 456"), `short number on blur (${await err()})`);
  check((await inp.getAttribute("aria-invalid")) === "true" && (await inp.evaluate((e) => e.validationMessage)).includes("9 digits"), "aria-invalid and custom validity");
  await inp.fill("788123456");
  check((await err()) === null, "clears as soon as the number is right");
  await ctx.close();
}

section("SIZES AND LOOK");
for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const r = await page.evaluate(() => {
    const h = ["sm", "md", "lg"].map((s) => Math.round(document.querySelector(`[data-case="size-${s}"] [data-rssb="field-box"]`).getBoundingClientRect().height));
    const btn = ["sm", "md", "lg"].map((s) => Math.round(document.querySelector(`[data-case="size-${s}"] [data-part="country"]`).getBoundingClientRect().height));
    const probe = (t, prop) => {
      const s = document.createElement("span");
      s.style[prop] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[prop];
      s.remove();
      return v;
    };
    const bcs = getComputedStyle(document.querySelector('[data-case="size-md"] [data-rssb="field-box"]'));
    const code = getComputedStyle(document.querySelector('[data-case="size-md"] [data-part="country"]'));
    return { h, btn, rest: bcs.borderTopColor === probe("border-soft", "borderTopColor"), code: code.color === probe("text-primary", "color") };
  });
  check(r.h.join() === "36,40,48" && r.btn.join() === "34,38,46", `${scheme}: box 36 / 40 / 48, country button fills it inside the border (${r.h} / ${r.btn})`);
  check(r.rest && r.code, `${scheme}: border-soft at rest, the code in text-primary`);
  await ctx.close();
}

section("390 AND FRENCH");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const r = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth <= innerWidth, fr: document.querySelector('[data-case="fr"] [data-part="country"]').getAttribute("aria-label") }));
  check(r.overflow && r.fr === "Indicatif du pays : Rwanda +250", `no horizontal scroll at 390, French name (${r.fr})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/phone-input");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/phone-input");
await axe(browser, FIX);

await browser.close();
done("Phone input");
