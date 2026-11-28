// Description list checks, run by npm run test:components (or: npm run test:components -- --only description-list).
// Fixtures: /components/description-list/fixtures, one [data-case] per layout x columns, values,
// copyable and long French text. Covers: semantic <dl> with div > dt + dd, label and value type and
// colour, label to value 4, columns per breakpoint, inline label third and dividers, horizontal
// dividers between pairs from lg, empty value (em dash hidden, "Not provided" read), RWF amounts and
// dates (<time datetime>), the copy Button (name, clipboard, status line, icon, row height), French
// locale formatting, no overflow at 390, console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/description-list/fixtures";
section("SOURCE");
await registryUsesPreset("description-list");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const list = (page, k) => page.locator(`[data-case="${k}"] dl[data-rssb="description-list"]`);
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
const columnsOf = (loc) =>
  loc.evaluate((dl) => new Set([...dl.querySelectorAll(':scope > [data-part="item"]')].map((i) => Math.round(i.getBoundingClientRect().left))).size);

section("SEMANTICS AND TYPE (1440)");
{
  const { ctx, page } = await open(browser, FIX);
  const shape = await list(page, "stacked-2").evaluate((dl) =>
    [...dl.children].every((c) => c.tagName === "DIV" && c.children.length === 2 && c.children[0].tagName === "DT" && c.children[1].tagName === "DD"),
  );
  check(shape, "every item is a div holding one dt and one dd");
  const t = await list(page, "stacked-1").locator('[data-part="item"]').first().evaluate((item) => {
    const dt = item.querySelector("dt");
    const dd = item.querySelector("dd");
    const s = (e) => getComputedStyle(e);
    return { dtSize: s(dt).fontSize, dtWeight: s(dt).fontWeight, dtColor: s(dt).color, ddSize: s(dd).fontSize, ddWeight: s(dd).fontWeight, ddColor: s(dd).color, gap: Math.round(dd.getBoundingClientRect().top - dt.getBoundingClientRect().bottom) };
  });
  check(t.dtSize === "14px" && t.dtWeight === "500" && t.dtColor === (await colourOf(page, "text-secondary")), "label is caption-medium text-secondary");
  check(t.ddSize === "16px" && t.ddWeight === "400" && t.ddColor === (await colourOf(page, "text-primary")), "value is content-regular text-primary");
  check(t.gap === 4, `label to value is 4 (${t.gap})`);

  for (const [c, want] of [[1, 1], [2, 2], [3, 3], [4, 4]]) {
    const n = await columnsOf(list(page, `stacked-${c}`));
    check(n === want, `stacked columns=${c} draws ${want} columns at 1440 (${n})`);
  }
  // Inline: the label takes a third; rows divided.
  const inl = await list(page, "inline").evaluate((dl) => {
    const items = [...dl.querySelectorAll('[data-part="item"]')];
    const dt = items[1].querySelector("dt").getBoundingClientRect();
    const dd = items[1].querySelector("dd").getBoundingClientRect();
    const w = dl.getBoundingClientRect().width;
    return { ratio: Math.round(((dd.left - dl.getBoundingClientRect().left) / w) * 100), same: Math.abs(dt.top - dd.top) < 2, first: getComputedStyle(items[0]).borderTopWidth, second: getComputedStyle(items[1]).borderTopWidth, color: getComputedStyle(items[1]).borderTopColor };
  });
  check(inl.same && inl.ratio >= 33 && inl.ratio <= 37, `inline puts the label beside the value, the value starting a third in (${inl.ratio}%)`);
  check(inl.first === "0px" && inl.second === "1px" && inl.color === (await colourOf(page, "border-default")), "inline rows are divided by a border-default line, none above the first");
  for (const n of [2, 3, 4]) {
    const h = await list(page, `horizontal-${n}`).evaluate((dl) => {
      const items = [...dl.querySelectorAll('[data-part="item"]')];
      return { cols: new Set(items.map((i) => Math.round(i.getBoundingClientRect().top))).size, borders: items.map((i) => getComputedStyle(i).borderLeftWidth) };
    });
    check(h.cols === 1 && h.borders[0] === "0px" && h.borders.slice(1).every((b) => b === "1px"), `horizontal with ${n} items: one row, a divider before every pair but the first`, [JSON.stringify(h)]);
  }

  // Values.
  const v = list(page, "values");
  const text = async (label) => v.locator('[data-part="item"]', { has: page.locator(`dt:text-is("${label}")`) }).locator("dd").innerText();
  check((await text("Amount")).startsWith("RWF 694,842"), `amount is written RWF 694,842 (${await text("Amount")})`);
  check((await text("Negative amount")).startsWith("−RWF 5,000"), "a negative amount takes a minus sign");
  const time = await v.locator("time").first().evaluate((t) => ({ dt: t.getAttribute("datetime"), text: t.textContent }));
  check(time.dt === "2026-06-20" && time.text === "20 Jun 2026", `date is <time datetime="2026-06-20">20 Jun 2026</time> (${JSON.stringify(time)})`);
  const empty = await v.locator('[data-part="empty"]').evaluateAll((els) => els.map((e) => ({ dash: e.querySelector('[aria-hidden="true"]')?.textContent, sr: e.querySelector(".sr-only")?.textContent, color: getComputedStyle(e).color })));
  check(empty.length === 2 && empty.every((e) => e.dash === "—" && e.sr === "Not provided"), "empty values (none and \"\") show a hidden em dash read as Not provided");
  check(empty[0].color === (await colourOf(page, "text-muted")), "the em dash is text-muted");
  check((await v.locator('[data-part="empty"] ~ [data-part="copy"]').count()) === 0, "an empty value has no copy Button");
  const amountNums = await v.locator('[data-part="text"]').first().evaluate((e) => getComputedStyle(e).fontVariantNumeric);
  check(amountNums.includes("tabular-nums"), "amounts use tabular figures");
  await ctx.close();
}

section("COPY");
{
  const { ctx, page } = await open(browser, FIX);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(page.url()).origin });
  const item = list(page, "values").locator('[data-part="item"]', { has: page.locator('dt:text-is("Account number")') });
  const btn = item.locator('[data-part="copy"]');
  check((await btn.getAttribute("aria-label")) === "Copy Account number", `the copy Button is named "Copy Account number" (${await btn.getAttribute("aria-label")})`);
  const h = await item.evaluate((i) => ({ dd: Math.round(i.querySelector("dd").getBoundingClientRect().height), b: Math.round(i.querySelector('[data-part="copy"]').getBoundingClientRect().height) }));
  check(h.b === 36 && h.dd === 24, `the 36 copy Button does not make the value row taller (row ${h.dd}, button ${h.b})`);
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  check(clip === "401240023545", `Enter copies copyValue (${clip})`);
  check((await btn.getAttribute("aria-label")) === "Account number copied", "after a copy the Button is named \"Account number copied\"");
  check((await item.locator('[role="status"]').textContent()) === "Account number copied", "a status line announces the copy");
  check(await btn.evaluate((b) => document.activeElement === b), "focus stays on the copy Button");
  await page.waitForTimeout(2200);
  check((await btn.getAttribute("aria-label")) === "Copy Account number" && (await item.locator('[role="status"]').textContent()) === "", "after two seconds the Button and status line reset");
  // Without copyValue: the shown text.
  const rssb = list(page, "stacked-1").locator('[data-part="item"]', { has: page.locator('dt:text-is("RSSB number")') }).locator('[data-part="copy"]');
  await rssb.click();
  await page.waitForTimeout(150);
  check((await page.evaluate(() => navigator.clipboard.readText())) === "10467015E", "without copyValue the shown value is copied");
  await ctx.close();
}

section("FRENCH AND 390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const fr = list(page, "french");
  const amount = await fr.locator('[data-part="text"]').first().innerText();
  check(/^RWF 394\s?654$/.test(amount.replace(/ | /g, " ")), `locale fr-RW groups thousands with a space (${amount})`);
  check((await fr.locator('[data-part="empty"] .sr-only').textContent()) === "Non renseigné", "text.empty translates the empty value");
  check((await fr.locator('[data-part="copy"]').getAttribute("aria-label")).startsWith("Copier "), "text.copy translates the copy Button's name");
  for (const k of ["stacked-4", "horizontal-4", "inline"]) {
    const n = await columnsOf(list(page, k));
    check(n === 1, `${k} is one column at 390 (${n})`);
  }
  const inl = await list(page, "inline").locator('[data-part="item"]').nth(1).evaluate((i) => i.querySelector("dd").getBoundingClientRect().top > i.querySelector("dt").getBoundingClientRect().bottom - 1);
  check(inl, "inline puts the label over the value below sm");
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/description-list");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/description-list");
await axe(browser, FIX);

await browser.close();
done("Description list");
