// Icon checks: the source uses preset classes; the generated data holds four styles (twotone: the line drawing with a 0.4 part) (linear with no
// faded part; bulk, filled in currentColor with its faded part at opacity 0.4 only; bold, every shape
// filled in currentColor, one tone). On the fixture page each size draws
// its box (16 / 20 / 24, the icon-* tokens) with the stroke scaled from 1.5 on the 24 grid; a named
// icon is role="img" with its label, the rest are hidden. On the Icons page the three styles draw at 16,
// 20 and 24 in currentColor, the bulk samples in icon-brand (light and dark), the bold samples solid,
// the grid's style switch redraws every icon and its usage snippet, and the markdown twin lists names
// and usage only. lint:usage flags a bulk icon (or its alias duotone) inside a control, a two-tone one
// other than the search glyph, and passes
// a standalone one; it flags a bold icon (or solid, filled) as a control's resting look and passes bold
// that follows a state. Then console and axe on the Icons page.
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
  // Bold: one tone, every shape filled in currentColor; fallbacks draw bulk or linear.
  const bold = block("const BOLD:");
  const boldShapes = [...bold.matchAll(/^ {4}\["[a-z]+", \{([^\n]*)\}\],$/gm)].map((m) => m[1]);
  const boldEntries = [...bold.matchAll(/^ {2}"([a-z0-9-]+)": \[/gm)].map((m) => m[1]);
  const boldFallbacks = [...(/ICON_BOLD_FALLBACKS = \{([\s\S]*?)\} as const/.exec(data)?.[1] ?? "").matchAll(/"([^"]+)": "(bulk|linear)"/g)].map((m) => m[1]);
  check(boldShapes.length > 0 && boldShapes.every((a) => /fill: "currentColor"/.test(a)), `every bold shape is fill="currentColor" (${boldShapes.length} shapes)`);
  check(!/opacity/.test(bold), "bold icons are one tone (no opacity in BOLD)");
  check(!/#|white|black|rgb/i.test(bold.replace(/"[a-z0-9-]+": \[/g, "")), "bold shapes carry no colour of their own (currentColor)");
  check(boldEntries.length + boldFallbacks.length === names.length && boldFallbacks.every((n) => names.includes(n) && !boldEntries.includes(n)), `every name draws in bold: ${boldEntries.length} twins + ${boldFallbacks.length} fallbacks = ${names.length}`);
  check(/export const ICON_NODES_BOLD: Record<IconName/.test(data), "ICON_NODES_BOLD covers every name and alias");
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
  // Inside a Button: the leading icon names the action (bulk; an arrow or chevron stays linear); the
  // trailing icon and an iconOnly button's only icon are linear, clear at 16 and 20.
  const inButtons = await page.$$eval('[data-rssb="button"]', (btns) =>
    btns.flatMap((b) => {
      const svgs = [...b.querySelectorAll("svg[data-icon]")];
      const labelled = (b.textContent ?? "").trim().length > 0;
      return svgs.map((s, i) => ({ name: s.dataset.icon, variant: s.getAttribute("data-variant"), lead: labelled && i === 0 && svgs.length && b.firstElementChild?.contains(s), labelled }));
    }),
  );
  const wrong = inButtons.filter((i) => (i.lead && !/^(arrow|chevron)-/.test(i.name) ? i.variant !== "bulk" : i.variant !== null));
  check(inButtons.length > 0 && wrong.length === 0, `Button icons: leading icons bulk (arrows linear), trailing and icon-only linear (${inButtons.length} icons; wrong: ${JSON.stringify(wrong.slice(0, 3))})`);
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
  const sol = res.samples.filter((s) => s.variant === "bold");
  check([lin, two, sol].every((g) => g.map((s) => s.size).join() === "16,20,24"), `${colorScheme}: the three styles drawn at 16, 20 and 24`);
  const solIcons = sol.flatMap((s) => s.icons);
  check(solIcons.length > 0 && solIcons.every((i) => i.variant === "bold" && i.faded === 0 && i.full > 0), `${colorScheme}: bold samples are solid, one tone (no faded part)`);
  check(solIcons.every((i) => i.colour !== res.brand), `${colorScheme}: bold samples are not icon-brand (they take the text colour)`);
  const all = res.samples.flatMap((s) => s.icons.map((i) => ({ ...i, size: s.size })));
  check(all.length > 0 && all.every((i) => i.w === i.size && i.h === i.size), `${colorScheme}: every sample draws its box (${all.length} icons at 16 / 20 / 24, three styles)`);
  check(all.every((i) => i.stroke === "currentColor" && i.strokeWidth === "1.5"), `${colorScheme}: every style draws in currentColor with the 1.5 stroke on the 24 grid`);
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
        bold: cards.filter((li) => li.querySelector("svg[data-icon]")?.getAttribute("data-variant") === "bold").length,
        labels: cards.map((li) => li.querySelector("button")?.getAttribute("aria-label") ?? ""),
      };
    });
  const linear = page.getByRole("button", { name: "Linear", exact: true });
  const bulkButton = page.getByRole("button", { name: "Bulk", exact: true });
  const before = await grid();
  check((await linear.getAttribute("aria-pressed")) === "true" && (await bulkButton.getAttribute("aria-pressed")) === "false", "the grid starts linear (Linear pressed)");
  const listed = JSON.parse(readFileSync(path.join(DOCS, "scripts", "icon-list.json"), "utf8")).icons.length;
  check(before.count === listed && before.bulk === 0 && before.bold === 0 && before.labels.every((l) => !l.includes("variant")), `linear: ${before.count} cards, none bulk, usage without variant`);
  await bulkButton.click();
  const after = await grid();
  check((await bulkButton.getAttribute("aria-pressed")) === "true", "Bulk pressed after a click");
  check(after.bulk === after.count && after.labels.every((l) => l.includes('variant="bulk"')), `bulk: all ${after.bulk} cards redraw bulk and copy <Icon … variant="bulk" />`);
  const twoButton = page.getByRole("button", { name: "Two-tone", exact: true });
  await twoButton.click();
  const two = await page.evaluate(() => [...document.querySelectorAll('section[aria-labelledby="all-icons"] li svg[data-icon]')].filter((s) => s.getAttribute("data-variant") === "twotone").length);
  check((await twoButton.getAttribute("aria-pressed")) === "true" && two === after.count, `two-tone: all ${two} cards redraw two-tone`);
  const boldButton = page.getByRole("button", { name: "Bold", exact: true });
  await boldButton.click();
  const solid = await grid();
  check((await boldButton.getAttribute("aria-pressed")) === "true" && solid.bold === solid.count && solid.labels.every((l) => l.includes('variant="bold"')), `bold: all ${solid.bold} cards redraw bold and copy <Icon … variant="bold" />`);
  await linear.click();
  const back = await grid();
  check(back.bulk === 0 && back.bold === 0, "Linear switches every card back");
  await ctx.close();
}

section("MARKDOWN TWIN");
{
  const res = await fetch(`${base}/foundations/icons.md`);
  const md = await res.text();
  check(res.ok && md.startsWith("# Icons"), `/foundations/icons.md answers (${res.status})`);
  check(!/<svg|<path|\bd="M|viewBox/.test(md), "the markdown twin carries no SVG drawing (names and usage only)");
  check(md.includes('variant="bulk"') && md.includes("text-icon-brand"), "the markdown twin shows the bulk usage and its colour class");
  check(md.includes('variant="bold"'), "the markdown twin shows the bold usage");
  check(/Linear, bulk, two-tone and bold/.test(md) && /`empty-wallet`/.test(md), "the markdown twin has the styles section and the icon names");
}

section("LINT");
{
  const { lintText } = await import(pathToFileURL(path.join(DOCS, "scripts", "lint-usage.mjs")).href);
  const head = 'import { Button } from "@/components/ui/button";\nimport { Icon } from "@/components/ui/icon";\nimport { DropdownMenuItem } from "@/components/ui/dropdown-menu";\n';
  const rules = (body) => lintText(`${head}export function X() {\n  return (\n    <div>\n      ${body}\n    </div>\n  );\n}\n`, "icon-variant-check.tsx").map((f) => f.rule);
  check(rules('<Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" variant="bulk" /></Button>').join() === "icon-bulk-in-control", "bulk Icon in an icon-only Button: icon-bulk-in-control");
  check(rules('<Button><Icon name="add" variant="bulk" /> Add dependant</Button>').join() === "icon-bulk-in-control", "bulk Icon in a labelled Button: icon-bulk-in-control");
  check(rules('<DropdownMenuItem><Icon name="eye" variant="bulk" /> View claim</DropdownMenuItem>').join() === "icon-bulk-in-control", "bulk Icon in a menu item: icon-bulk-in-control");
  check(rules('<Button iconOnly variant="ghost" aria-label="Search"><Icon name="search-normal" variant="twotone" /></Button>').length === 0, "two-tone search glyph in a search trigger: no finding");
  check(rules('<Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" variant="twotone" /></Button>').join() === "icon-bulk-in-control", "two-tone Icon other than search in a control: icon-bulk-in-control");
  check(rules('<Icon name="empty-wallet" variant="bulk" size={24} className="text-icon-brand" />').length === 0, "standalone bulk Icon in icon-brand: no finding");
  check(rules('<Button iconOnly variant="ghost" aria-label="Edit claim"><Icon name="edit" /></Button>').length === 0, "linear Icon in an icon-only Button: no finding");
  for (const [alias, target] of [["two-tone", "twotone"], ["duotone", "bulk"]]) {
    const f = lintText(`${head}export function X() {\n  return <Icon name="empty-wallet" variant="${alias}" size={24} />;\n}\n`, "alias.tsx");
    check(f.length === 1 && f[0].rule === "unknown-value" && f[0].hint.includes(`variant="${target}"`), `variant="${alias}": unknown-value, hint names ${target}`);
  }
  check(rules('<Icon name="empty-wallet" variant="twotone" size={24} />').length === 0, 'variant="twotone" is a style of its own: no finding standalone');
  for (const alias of ["solid", "filled", "fill"]) {
    const f = lintText(`${head}export function X() {\n  return <Icon name="user" variant="${alias}" size={24} />;\n}\n`, "alias.tsx");
    check(f.length === 1 && f[0].rule === "unknown-value" && f[0].hint.includes('variant="bold"'), `variant="${alias}": unknown-value, hint names bold`);
  }
  check(rules('<Button iconOnly variant="ghost" aria-label="Save claim"><Icon name="save-2" variant="bold" /></Button>').join() === "icon-bold-in-control", "bold Icon as a Button's resting look: icon-bold-in-control");
  check(rules('<DropdownMenuItem><Icon name="eye" variant="bold" /> View claim</DropdownMenuItem>').join() === "icon-bold-in-control", "bold Icon in a menu item: icon-bold-in-control");
  check(rules('<Button iconOnly variant="ghost" aria-label="Save claim" aria-pressed={saved}><Icon name="save-2" variant="bold" /></Button>').length === 0, "bold Icon in a Button that states aria-pressed: no finding");
  check(rules('<Button iconOnly variant="ghost" aria-label="Save claim"><Icon name="save-2" variant={saved ? "bold" : "linear"} /></Button>').length === 0, "bold that follows a state (variant={saved ? ...}): no finding");
  check(rules('<Button iconOnly variant="ghost" aria-label="Favourite">{on ? <Icon name="star" variant="bold" /> : <Icon name="star" />}</Button>').length === 0, "bold Icon in a state branch: no finding");
  check(rules('<Icon name="user" variant="bold" size={24} />').length === 0, "standalone bold Icon (a solid mark): no finding");
  check(rules('<Button><Icon name="add" variant="duotone" /> Add</Button>').sort().join() === "icon-bulk-in-control,unknown-value", 'variant="duotone" in a Button: the alias counts as bulk (icon-bulk-in-control)');
}

section("CONSOLE");
await noConsoleErrors(browser, "/foundations/icons");
section("AXE");
await axe(browser, "/foundations/icons");

await browser.close();
done("Icon");
