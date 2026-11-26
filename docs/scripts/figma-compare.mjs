// Figma vs code for the Button: renders the real registry/ui/button.tsx (server
// markup) in the same grid as the Figma set 354:1501 and writes
// _review/t6/figma-vs-code.png: Figma render | code | code at 50% over Figma |
// states Figma does not have. Needs a docs server on :3310 (or pass a base URL)
// for the site CSS and fonts. Usage: node scripts/figma-compare.mjs [baseUrl]
// PLAYWRIGHT_PATH as in screenshots.mjs.
import { mkdirSync, readFileSync } from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const require = createRequire(import.meta.url);

// Load the TSX component in Node: sucrase (ships with Tailwind) transpiles it,
// and "@/..." resolves to the docs root as in tsconfig.json.
require("sucrase/register/ts");
require("sucrase/register/tsx");
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  return resolve.call(this, request.startsWith("@/") ? path.join(root, request.slice(2)) : request, ...rest);
};
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { Button } = require(path.join(root, "registry/ui/button.tsx"));
// icons.tsx relies on the automatic JSX runtime; sucrase emits React.createElement.
globalThis.React = React;
const { PlusIcon } = require(path.join(root, "components/icons.tsx"));

// ---- The Figma grid (frame 953 x 1332 at 1x; positions measured on the @2x render) ----
const COL_X = [20, 280, 502, 778]; // Default | Disabled | Hover | Selected (= our focus)
const ROW_CY = [38, 116, 202, 290, 374, 452, 540, 626, 704, 786, 866, 944, 1032, 1118, 1196, 1282];
const SIZES = ["sm", "md", "lg"];
const STATE_BY_COL = ["default", "disabled", "hover", "focus"];
const cells = [];
const groups = [
  ["primary", 0],
  ["secondary", 4],
  ["ghost", 7], // Figma Type=Default (and the Tertiary cells below)
  ["outline", 10],
  ["destructive", 13],
];
for (const [variant, first] of groups)
  SIZES.forEach((size, i) =>
    COL_X.forEach((x, c) => {
      // Figma row 8 (Small) holds Tertiary Default (col 1) and Tertiary Selected (col 4).
      const v = variant === "ghost" && size === "sm" && (c === 0 || c === 3) ? "tertiary" : variant;
      cells.push({ variant: v, size, state: STATE_BY_COL[c], x, cy: ROW_CY[first + i], added: c === 1 && variant !== "primary" });
    }),
  );
// Figma row 4: Primary Loading S, M, L in columns 1, 3, 4.
[0, 2, 3].forEach((c, i) => cells.push({ variant: "primary", size: SIZES[i], state: "loading", x: COL_X[c], cy: ROW_CY[3], added: false }));

const HEIGHT = { sm: 36, md: 40, lg: 48 };
const button = ({ variant, size, state, icon = false }) =>
  React.createElement(
    Button,
    {
      variant,
      size,
      ...(icon ? { leadingIcon: React.createElement(PlusIcon), "data-icon": "" } : {}),
      disabled: state === "disabled",
      loading: state === "loading",
      ...(["hover", "focus", "pressed"].includes(state) ? { "data-force-state": state } : {}),
    },
    "Button Text",
  );
const grid = renderToStaticMarkup(
  React.createElement(
    "div",
    { style: { position: "relative", width: 953, height: 1332 } },
    cells.map((c, i) =>
      React.createElement(
        "div",
        {
          key: i,
          style: {
            position: "absolute",
            left: c.x,
            top: c.cy - HEIGHT[c.size] / 2,
            ...(c.added ? { outline: "1px dashed var(--rssb-neutral-300)", outlineOffset: 6, borderRadius: 8 } : {}),
          },
        },
        button(c),
      ),
    ),
  ),
);

// ---- States Figma does not have, every variant x size ----
const EXTRA = ["pressed", "disabled", "loading", "focus", "icon", "icon loading"];
const ALL = [...groups.map(([v]) => v).slice(0, 2), "tertiary", ...groups.map(([v]) => v).slice(2)];
const extra = renderToStaticMarkup(
  React.createElement(
    "table",
    { style: { borderSpacing: "24px 16px", font: "500 13px ui-monospace, monospace", color: "var(--rssb-text-muted)" } },
    React.createElement(
      "thead",
      null,
      React.createElement("tr", null, React.createElement("th"), ...EXTRA.map((s) => React.createElement("th", { key: s, style: { textAlign: "left" } }, s))),
    ),
    React.createElement(
      "tbody",
      null,
      ...ALL.flatMap((variant) =>
        SIZES.map((size) =>
          React.createElement(
            "tr",
            { key: variant + size },
            React.createElement("td", null, `${variant} ${size}`),
            ...EXTRA.map((col) =>
              React.createElement(
                "td",
                { key: col },
                button({ variant, size, state: col === "icon" ? "default" : col === "icon loading" ? "loading" : col, icon: col.startsWith("icon") }),
              ),
            ),
          ),
        ),
      ),
    ),
  ),
);

// ---- Compose in the browser and capture ----
async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    const p = process.env.PLAYWRIGHT_PATH;
    if (!p) throw new Error("Playwright not found. Set PLAYWRIGHT_PATH to a playwright package folder.");
    return import(pathToFileURL(path.join(p, "index.mjs")).href);
  }
}
const base = process.argv[2] ?? "http://localhost:3310";
const figma = `data:image/png;base64,${readFileSync(path.join(root, "..", "audit", "shots-2", "354-1501@2x.png")).toString("base64")}`;
const out = path.join(root, "_review", "t6");
mkdirSync(out, { recursive: true });

const caption = (t) => `<p style="margin:0 0 12px;font:600 16px var(--rssb-font-sans);color:var(--rssb-text-primary)">${t}</p>`;
const panel = (title, inner) => `<section style="flex:none">${caption(title)}<div style="background:var(--rssb-white)">${inner}</div></section>`;
const html = `
<div id="compare" style="display:flex;gap:48px;align-items:flex-start;padding:32px;background:var(--rssb-bg-subtle);width:max-content">
  ${panel("Figma 354:1501 (render)", `<img src="${figma}" width="953" height="1332" style="display:block">`)}
  ${panel("Code: registry/ui/button.tsx (dashed = state Figma lacks)", grid)}
  ${panel("Overlay: code at 50% on Figma", `<div style="position:relative;width:953px;height:1332px"><img src="${figma}" width="953" height="1332" style="display:block;position:absolute;inset:0"><div style="position:absolute;inset:0;opacity:.5">${grid}</div></div>`)}
  ${panel("Code: states Figma does not have", `<div style="padding:8px">${extra}</div>`)}
</div>`;

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: "light", deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto(base + "/components/button", { waitUntil: "networkidle" });
await page.evaluate((markup) => {
  document.body.innerHTML = markup;
}, html);
await page.waitForTimeout(400);
const file = path.join(out, "figma-vs-code.png");
await page.locator("#compare").screenshot({ path: file, animations: "disabled" });
console.log(file);

// Measured heights of every rendered Button by size and state, and loading vs
// default width per variant and size (for DIFF.md and the T6 report).
const measured = await page.$$eval("#compare button", (bs) =>
  bs.map((b) => {
    const r = b.getBoundingClientRect();
    const style = b.getAttribute("style");
    const variant = `${/--btn-bg:([^;]+)/.exec(style)?.[1]} ${/--btn-fg:([^;]+)/.exec(style)?.[1]}`;
    const size = /rssb-button-(sm|md|lg)-height/.exec(b.className)?.[1];
    const state = b.dataset.forceState ?? (b.disabled ? "disabled" : b.hasAttribute("data-loading") ? "loading" : "default");
    const growth = parseFloat(getComputedStyle(b).columnGap) + parseFloat(getComputedStyle(b.querySelector("svg") ?? b).width || "0");
    return { variant, size, state, icon: b.hasAttribute("data-icon"), h: r.height, w: Math.round(r.width * 100) / 100, growth };
  }),
);
const heights = {};
for (const m of measured) (heights[m.size] ??= {})[m.state] = [...new Set([...(heights[m.size][m.state] ?? []), m.h])];
console.log("heights by size and state:", JSON.stringify(heights));
// Loading with a leading icon: same width as default with the icon. Loading without
// one: default width plus the spinner box and the gap.
const pairs = measured.filter((m) => m.state === "loading");
const same = (a, b) => a.variant === b.variant && a.size === b.size && b.state === "default" && a.icon === b.icon;
const withIcon = pairs.filter((l) => l.icon).every((l) => measured.filter((d) => same(l, d)).every((d) => Math.abs(d.w - l.w) < 0.02));
const withoutIcon = pairs.filter((l) => !l.icon).every((l) => measured.filter((d) => same(l, d)).every((d) => Math.abs(l.w - d.w - l.growth) < 0.02));
console.log(`loading with leading icon keeps the default width (every variant and size): ${withIcon}`);
console.log(`loading without icon = default width + spinner + gap (every variant and size): ${withoutIcon}`);
await browser.close();
