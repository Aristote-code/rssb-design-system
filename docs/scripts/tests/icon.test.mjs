// Icon checks: the source uses preset classes; the generated data holds both styles (linear with no
// faded part; bulk, filled in currentColor with its faded part at opacity 0.4 only). On the fixture page each size draws
// its box (16 / 20 / 24, the icon-* tokens) with the stroke scaled from 1.5 on the 24 grid; a named
// icon is role="img" with its label, the rest are hidden. On the Icons page both styles draw at 16,
// 20 and 24 in currentColor, the bulk samples in icon-brand (light and dark), the grid's style
// switch redraws every icon and its usage snippet, and the markdown twin lists names and usage only.
// lint:usage flags a bulk icon (or an alias such as twotone) inside a control and passes a standalone one. Then console and
// axe on the Icons page.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DOCS, axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("icon");
{
  const data = readFileSync(path.join(DOCS, "registry", "ui", "icon-data.ts"), "utf8");
  const block = (start) => data.slice(data.indexOf(start), data.indexOf("\n};", data.indexOf(start)));
  const linear = block("const NODES:");
  const bulk = block("const BULK:");
  const opacities = [...bulk.matchAll(/opacity: "([^"]+)"/g)].map((m) => m[1]);
  const entries = [...bulk.matchAll(/^ {2}"([a-z0-9-]+)": \[([\s\S]*?)^ {2}\],/gm)];
  const fallbacks = [...(/ICON_BULK_FALLBACKS = \[([\s\S]*?)\] as const/.exec(data)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const names = [...(/ICON_NAMES = \[([\s\S]*?)\] as const/.exec(data)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  check(!/opacity/.test(linear), "linear icons have no faded part (no opacity in ICON_NODES)");
  check(opacities.length > 0 && opacities.every((o) => o === "0.4"), `every faded shape of a bulk icon is opacity 0.4 (${opacities.length} shapes)`);
  check(entries.length > 0 && entries.every(([, , body]) => /opacity: "0.4"/.test(body)), `every bulk icon has a faded part (${entries.length} icons)`);
  check(entries.length + fallbacks.length === names.length && fallbacks.every((n) => names.includes(n)), `every name draws in bulk: ${entries.length} twins + ${fallbacks.length} linear fallbacks = ${names.length}`);
  check(!/#|white|black|rgb/i.test(bulk.replace(/"[a-z0-9-]+": \[/g, "")), "bulk shapes carry no colour of their own (currentColor)");
  const fills = [...bulk.matchAll(/fill: "([^"]+)"/g)].map((m) => m[1]);
  check(fills.length > 0 && fills.every((f) => f === "currentColor"), `bulk shapes are filled in currentColor (${fills.length} filled shapes)`);
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("FIXTURES");
{
  const { ctx, page } = await open(browser, "/components/button/fixtures");
  const icons = await page.$$eval('[data-case="icons"] svg', (els) =>
    els.map((s) => {
      const r = s.getBoundingClientRect();
      return { w: r.width, h: r.height, stroke: s.getAttribute("stroke-width"), hidden: s.getAttribute("aria-hidden"), role: s.getAttribute("role"), label: s.getAttribute("aria-label"), variant: s.getAttribute("data-variant"), faded: s.querySelectorAll("[opacity]").length };
    }),
  );
  const sizes = icons.map((i) => `${i.w}x${i.h}`);
  check(sizes.join() === "16x16,20x20,24x24,20x20", `Icon sizes 16, 20, 24 and the default 20 (${sizes.join(", ")})`);
  check(icons.every((i) => i.stroke === "1.5"), "every icon draws the 1.5 stroke on its 24 grid (scales with the box)");
  check(icons.slice(0, 3).every((i) => i.hidden === "true") && icons[3].role === "img" && icons[3].label === "Search", "decorative icons are aria-hidden; a labelled icon is role=img with its name");
  check(icons.every((i) => i.variant === null && i.faded === 0), "without variant an icon is linear: no data-variant, no faded part (controls unchanged)");
  const buttonIcons = await page.$$eval("button svg[data-icon]", (els) => els.filter((s) => s.getAttribute("data-variant") || s.querySelector("[opacity]")).length);
  check(buttonIcons === 0, `every icon inside a Button on the fixture page is linear (${buttonIcons} bulk)`);
  await ctx.close();
}

section("STYLES (Icons page)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, "/foundations/icons", { colorScheme });
  const res = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--rssb-icon-brand)";
    document.body.append(probe);
    const brand = getComputedStyle(probe).color;
    probe.remove();
    const samples = [...document.querySelectorAll("[data-style-sample]")].map((el) => ({
      variant: el.getAttribute("data-style-sample"),
      size: Number(el.getAttribute("data-size")),
      icons: [...el.querySelectorAll("svg")].map((s) => {
        const r = s.getBoundingClientRect();
        const faded = [...s.querySelectorAll("[opacity]")];
        return {
          name: s.getAttribute("data-icon"),
          w: r.width,
          h: r.height,
          stroke: s.getAttribute("stroke"),
          strokeWidth: s.getAttribute("stroke-width"),
          variant: s.getAttribute("data-variant"),
          faded: faded.length,
          fadedValues: faded.map((f) => f.getAttribute("opacity")),
          fadedComputed: faded.map((f) => getComputedStyle(f).opacity),
          full: s.querySelectorAll(":scope > :not([opacity])").length,
          colour: getComputedStyle(s).color,
          hidden: s.getAttribute("aria-hidden"),
        };
      }),
    }));
    return { brand, samples };
  });
  const lin = res.samples.filter((s) => s.variant === "linear");
  const two = res.samples.filter((s) => s.variant === "bulk");
  check(lin.map((s) => s.size).join() === "16,20,24" && two.map((s) => s.size).join() === "16,20,24", `${colorScheme}: both styles drawn at 16, 20 and 24`);
  const all = res.samples.flatMap((s) => s.icons.map((i) => ({ ...i, size: s.size })));
  check(all.length > 0 && all.every((i) => i.w === i.size && i.h === i.size), `${colorScheme}: every sample draws its box (${all.length} icons at 16 / 20 / 24, both styles)`);
  check(all.every((i) => i.stroke === "currentColor" && i.strokeWidth === "1.5"), `${colorScheme}: both styles draw in currentColor with the 1.5 stroke on the 24 grid`);
  check(all.every((i) => i.hidden === "true"), `${colorScheme}: samples are decorative (aria-hidden)`);
  const linIcons = lin.flatMap((s) => s.icons);
  const twoIcons = two.flatMap((s) => s.icons);
  check(linIcons.every((i) => i.variant === null && i.faded === 0), `${colorScheme}: linear samples have no faded part`);
  check(twoIcons.every((i) => i.variant === "bulk" && i.faded > 0 && i.full > 0), `${colorScheme}: bulk samples have a faded part and a full-strength part`);
  check(twoIcons.every((i) => i.fadedValues.every((v) => v === "0.4") && i.fadedComputed.every((v) => v === "0.4")), `${colorScheme}: the faded part is opacity 0.4 of currentColor`);
  check(twoIcons.every((i) => i.colour === res.brand), `${colorScheme}: bulk samples are icon-brand (${res.brand})`, twoIcons.filter((i) => i.colour !== res.brand).map((i) => `${i.name}: ${i.colour}`));
  check(linIcons.every((i) => i.colour !== res.brand), `${colorScheme}: linear samples are not icon-brand`);
  await ctx.close();
}

section("GRID STYLE SWITCH");
{
  const { ctx, page } = await open(browser, "/foundations/icons");
  const grid = () =>
    page.evaluate(() => {
      const cards = [...document.querySelectorAll('section[aria-labelledby="all-icons"] li')];
      return {
        count: cards.length,
        bulk: cards.filter((li) => li.querySelector("svg[data-icon]")?.getAttribute("data-variant") === "bulk").length,
        labels: cards.map((li) => li.querySelector("button")?.getAttribute("aria-label") ?? ""),
      };
    });
  const linear = page.getByRole("button", { name: "Linear", exact: true });
  const bulkButton = page.getByRole("button", { name: "Bulk", exact: true });
  const before = await grid();
  check((await linear.getAttribute("aria-pressed")) === "true" && (await bulkButton.getAttribute("aria-pressed")) === "false", "the grid starts linear (Linear pressed)");
  check(before.count === 149 && before.bulk === 0 && before.labels.every((l) => !l.includes("variant")), `linear: ${before.count} cards, none bulk, usage without variant`);
  await bulkButton.click();
  const after = await grid();
  check((await bulkButton.getAttribute("aria-pressed")) === "true", "Bulk pressed after a click");
  check(after.bulk === after.count && after.labels.every((l) => l.includes('variant="bulk"')), `bulk: all ${after.bulk} cards redraw bulk and copy <Icon … variant="bulk" />`);
  await linear.click();
  const back = await grid();
  check(back.bulk === 0, "Linear switches every card back");
  await ctx.close();
}

section("MARKDOWN TWIN");
{
  const res = await fetch(`${base}/foundations/icons.md`);
  const md = await res.text();
  check(res.ok && md.startsWith("# Icons"), `/foundations/icons.md answers (${res.status})`);
  check(!/<svg|<path|\bd="M|viewBox/.test(md), "the markdown twin carries no SVG drawing (names and usage only)");
  check(md.includes('variant="bulk"') && md.includes("text-icon-brand") && !/twotone/.test(md), "the markdown twin shows the bulk usage and its colour class, and no twotone");
  check(/Linear and bulk/.test(md) && /`empty-wallet`/.test(md), "the markdown twin has the styles section and the icon names");
}

section("LINT");
{
  const { lintText } = await import(pathToFileURL(path.join(DOCS, "scripts", "lint-usage.mjs")).href);
  const head = 'import { Button } from "@/components/ui/button";\nimport { Icon } from "@/components/ui/icon";\nimport { DropdownMenuItem } from "@/components/ui/dropdown-menu";\n';
  const rules = (body) => lintText(`${head}export function X() {\n  return (\n    <div>\n      ${body}\n    </div>\n  );\n}\n`, "icon-variant-check.tsx").map((f) => f.rule);
  check(rules('<Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" variant="bulk" /></Button>').join() === "icon-bulk-in-control", "bulk Icon in an icon-only Button: icon-bulk-in-control");
  check(rules('<Button><Icon name="add" variant="bulk" /> Add dependant</Button>').join() === "icon-bulk-in-control", "bulk Icon in a labelled Button: icon-bulk-in-control");
  check(rules('<DropdownMenuItem><Icon name="eye" variant="bulk" /> View claim</DropdownMenuItem>').join() === "icon-bulk-in-control", "bulk Icon in a menu item: icon-bulk-in-control");
  check(rules('<Icon name="empty-wallet" variant="bulk" size={24} className="text-icon-brand" />').length === 0, "standalone bulk Icon in icon-brand: no finding");
  check(rules('<Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" /></Button>').length === 0, "linear Icon in an icon-only Button: no finding");
  for (const alias of ["twotone", "two-tone", "duotone", "filled"]) {
    const f = lintText(`${head}export function X() {\n  return <Icon name="empty-wallet" variant="${alias}" size={24} />;\n}\n`, "alias.tsx");
    check(f.length === 1 && f[0].rule === "unknown-value" && f[0].hint.includes('variant="bulk"'), `variant="${alias}": unknown-value, hint names bulk`);
  }
  check(rules('<Button><Icon name="add" variant="twotone" /> Add</Button>').sort().join() === "icon-bulk-in-control,unknown-value", 'variant="twotone" in a Button: the alias counts as bulk (icon-bulk-in-control)');
}

section("CONSOLE");
await noConsoleErrors(browser, "/foundations/icons");
section("AXE");
await axe(browser, "/foundations/icons");

await browser.close();
done("Icon");
