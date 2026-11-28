// Summary total checks, run by npm run test:components (or: --only summary-total).
// Fixtures: /components/summary-total/fixtures. Covers: a <section> named by its title; the lines
// and total in one <dl>; line label caption-regular text-secondary and amount caption-medium
// text-primary, end-aligned, tabular; a deduction prints "−" hidden and reads "minus" (translated);
// the rule over the total (border-default; border-selected on highlight) and none without lines;
// total label content-bold and value feature-bold; outline (bg-surface, border-default) and
// highlight (bg-primary-subtle, border-selected, every line text-primary); padding 16 (24 from sm);
// long French text at 390 stays inside with amounts on one line; light and dark; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/summary-total/fixtures";
section("SOURCE");
await registryUsesPreset("summary-total");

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
const read = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="summary-total"]`).evaluate((el) => {
    const s = getComputedStyle(el);
    const title = el.querySelector('[data-part="title"]');
    const items = [...el.querySelectorAll('[data-part="item"]')];
    const total = el.querySelector('[data-part="total"]');
    const dt = items[0]?.querySelector("dt");
    const dd = items[0]?.querySelector("dd");
    const ded = el.querySelector('[data-deduction] dd');
    const ts = getComputedStyle(total);
    const box = el.getBoundingClientRect();
    return {
      tag: el.tagName, named: title ? el.getAttribute("aria-labelledby") === title.id : el.hasAttribute("aria-labelledby"),
      dls: el.querySelectorAll("dl").length, bg: s.backgroundColor, border: s.borderTopColor, pad: s.paddingTop,
      label: dt ? [getComputedStyle(dt).fontSize, getComputedStyle(dt).fontWeight, getComputedStyle(dt).color] : null,
      amount: dd ? [getComputedStyle(dd).fontSize, getComputedStyle(dd).fontWeight, getComputedStyle(dd).color, getComputedStyle(dd).fontVariantNumeric, Math.round(box.right - dd.getBoundingClientRect().right)] : null,
      ded: ded ? { visible: ded.querySelector('[aria-hidden="true"]')?.textContent, sr: ded.querySelector(".sr-only")?.textContent, text: ded.textContent } : null,
      rule: [ts.borderTopWidth, ts.borderTopColor],
      totalLabel: [getComputedStyle(total.querySelector("dt")).fontSize, getComputedStyle(total.querySelector("dt")).fontWeight],
      totalValue: [getComputedStyle(total.querySelector("dd")).fontSize, getComputedStyle(total.querySelector("dd")).fontWeight, getComputedStyle(total.querySelector("dd")).color],
      desc: el.querySelector('[data-part="description"]') ? getComputedStyle(el.querySelector('[data-part="description"]')).color : null,
    };
  });

for (const scheme of ["light", "dark"]) {
  section(`VARIANTS (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const o = await read(page, "outline");
  check(o.tag === "SECTION" && o.named && o.dls === 1, "a <section> named by its title; lines and total in one <dl>");
  check(o.bg === (await colourOf(page, "bg-surface", "backgroundColor")) && o.border === (await colourOf(page, "border-default")), "outline: bg-surface with a border-default edge");
  check(o.pad === "23px", `24 from the outer edge at 1440 (${o.pad} + 1)`);
  check(o.label[0] === "14px" && o.label[1] === "400" && o.label[2] === (await colourOf(page, "text-secondary")), "line label caption-regular text-secondary");
  check(o.amount[0] === "14px" && o.amount[1] === "500" && o.amount[2] === (await colourOf(page, "text-primary")) && o.amount[3].includes("tabular-nums"), "amount caption-medium text-primary, tabular");
  check(o.amount[4] === 24, `amounts end-aligned at the content edge (${o.amount[4]})`);
  check(o.ded.visible === "− " && o.ded.sr === "minus " && o.ded.text.includes("RWF 27,700"), `a deduction: "−" shown, "minus" read (${o.ded.text})`);
  check(o.rule[0] === "1px" && o.rule[1] === (await colourOf(page, "border-default")), "a border-default rule over the total");
  check(o.totalLabel.join() === "16px,700" && o.totalValue[0] === "24px" && o.totalValue[1] === "700", "total label content-bold, value feature-bold");
  check(o.desc === (await colourOf(page, "text-secondary")), "description text-secondary");
  const h = await read(page, "highlight");
  check(h.bg === (await colourOf(page, "bg-primary-subtle", "backgroundColor")) && h.border === (await colourOf(page, "border-selected")), "highlight: bg-primary-subtle with a border-selected edge");
  const tp = await colourOf(page, "text-primary");
  check(h.label[2] === tp && h.desc === tp && h.totalValue[2] === tp, "highlight: every line text-primary on the tint");
  check(h.rule[1] === (await colourOf(page, "border-selected")), "highlight: the rule is border-selected");
  const t = await read(page, "total-only");
  check(t.rule[0] === "0px", "total only: no rule");
  const n = await read(page, "no-title");
  check(!n.named, "no title: the section is not labelled");
  await ctx.close();
}

section("LONG TEXT (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const r = await page.locator('[data-case="long"] [data-rssb="summary-total"]').evaluate((el) => {
    const box = el.getBoundingClientRect();
    const out = [...el.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > box.right + 1).length;
    const amounts = [...el.querySelectorAll('[data-part="item"] dd')].map((d) => Math.round(d.getBoundingClientRect().height));
    return { out, amounts, pad: getComputedStyle(el).paddingTop, sr: el.querySelector(".sr-only")?.textContent };
  });
  check(r.out === 0, `long French summary stays inside (${r.out})`);
  check(r.amounts.every((h) => h <= 20), `amounts stay on one line (${r.amounts})`);
  check(r.pad === "15px", `16 from the edge below sm (${r.pad} + 1)`);
  check(r.sr === "moins ", `text.minus translates the deduction word (${r.sr})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/summary-total");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/summary-total");
await axe(browser, FIX);

await browser.close();
done("Summary total");
