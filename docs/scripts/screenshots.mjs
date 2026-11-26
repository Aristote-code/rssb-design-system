// Review screenshots. Needs the dev or prod server on :3310.
// Usage: node scripts/screenshots.mjs [baseUrl] [--t5 | --t6]
//   --t5  only the T5 foundations review set, into _review/t5/
//   --t6  only the T6 Button review set (page + close-ups), into _review/t6/
// Playwright: uses a local `playwright` install if present, else PLAYWRIGHT_PATH
// (for example the copy that ships with the extract-site skill).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const t5 = process.argv.includes("--t5");
const t6 = process.argv.includes("--t6");
const out = path.join(here, "..", "_review", t5 ? "t5" : t6 ? "t6" : "");
mkdirSync(out, { recursive: true });

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    const p = process.env.PLAYWRIGHT_PATH;
    if (!p) throw new Error("Playwright not found. Set PLAYWRIGHT_PATH to a playwright package folder.");
    return import(pathToFileURL(path.join(p, "index.mjs")).href);
  }
}

const base = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "http://localhost:3310";
const pages = [
  ["intro", "/introduction"],
  ["colour", "/foundations/colour"],
  ["button", "/components/button"],
];
const viewports = [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
];

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

async function shot(name, url, viewport, colorScheme, fn) {
  const ctx = await browser.newContext({ viewport, colorScheme, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  if (fn) await fn(page);
  const file = path.join(out, `${name}.png`);
  await page.screenshot({ path: file, fullPage: !fn });
  console.log(file);
  await ctx.close();
}

if (t5) {
  const desktop = viewports[0][1];
  for (const [pName, url] of [
    ["colour", "/foundations/colour"],
    ["typography", "/foundations/typography"],
    ["spacing", "/foundations/spacing"],
    ["button", "/components/button"],
  ]) {
    await shot(`${pName}-desktop-light`, url, desktop, "light");
    await shot(`${pName}-desktop-dark`, url, desktop, "dark");
  }
  await shot("intro-mobile-light", "/introduction", viewports[1][1], "light");
  await browser.close();
  process.exit(0);
}

if (t6) {
  const [desktop, mobile] = [viewports[0][1], viewports[1][1]];
  const url = "/components/button";
  await shot("button-desktop-light", url, desktop, "light");
  await shot("button-desktop-dark", url, desktop, "dark");
  await shot("button-mobile-light", url, mobile, "light");
  // Close-ups: one example section (heading, notes, preview) per file.
  const closeup = async (name, ids, colorScheme) => {
    const ctx = await browser.newContext({ viewport: desktop, colorScheme, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto(base + url, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const boxes = [];
    for (const id of ids) boxes.push(await page.locator(`section[aria-labelledby="${id}"]`).boundingBox());
    const top = Math.min(...boxes.map((b) => b.y));
    const bottom = Math.max(...boxes.map((b) => b.y + b.height));
    const left = Math.min(...boxes.map((b) => b.x));
    const right = Math.max(...boxes.map((b) => b.x + b.width));
    const file = path.join(out, `${name}.png`);
    await page.screenshot({ path: file, fullPage: true, clip: { x: left - 16, y: top - 16, width: right - left + 32, height: bottom - top + 32 } });
    console.log(file);
    await ctx.close();
  };
  await closeup("closeup-matrix-light", ["sizes"], "light");
  await closeup("closeup-states-light", ["states"], "light");
  await closeup("closeup-states-dark", ["states"], "dark");
  await closeup("closeup-icon-slots-light", ["leading-icon", "trailing-icon", "icon-only"], "light");
  await closeup("closeup-variants-dark", ["primary", "secondary", "tertiary", "outline", "ghost", "destructive"], "dark");
  await closeup("closeup-disabled-light", ["disabled"], "light");
  await closeup("closeup-disabled-dark", ["disabled"], "dark");
  // Secondary enabled vs disabled in dark: the Secondary and Primary rows of the states matrix.
  for (const scheme of ["dark", "light"]) {
    const ctx = await browser.newContext({ viewport: desktop, colorScheme: scheme, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto(base + url, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const table = page.locator('table:has(caption:text-is("Button variants by state"))');
    await table.scrollIntoViewIfNeeded();
    const file = path.join(out, `closeup-secondary-enabled-vs-disabled-${scheme}.png`);
    await table.screenshot({ path: file });
    console.log(file);
    await ctx.close();
  }
  await browser.close();
  process.exit(0);
}

for (const [pName, url] of pages) {
  for (const [vName, vp] of viewports) {
    await shot(`${pName}-${vName}-light`, url, vp, "light");
    if (pName === "button") await shot(`${pName}-${vName}-dark`, url, vp, "dark");
  }
}

// Interaction states (viewport-only captures)
const desktop = viewports[0][1];
const mobile = viewports[1][1];
await shot("state-search-desktop-light", "/introduction", desktop, "light", async (p) => {
  await p.keyboard.press("Control+k");
  await p.keyboard.type("co");
  await p.waitForTimeout(250);
});
await shot("state-search-mobile-dark", "/introduction", mobile, "dark", async (p) => {
  await p.keyboard.press("/");
  await p.waitForTimeout(250);
});
await shot("state-mobile-menu-light", "/components/button", mobile, "light", async (p) => {
  await p.getByRole("button", { name: "Open navigation" }).click();
  await p.waitForTimeout(600);
});
await shot("state-mobile-toc-open-light", "/components/button", mobile, "light", async (p) => {
  await p.getByRole("button", { name: "On this page" }).click();
  await p.waitForTimeout(700);
});
await shot("state-rail-scrollspy-light", "/components/button", desktop, "light", async (p) => {
  await p.evaluate(() => window.scrollTo(0, document.getElementById("secondary").offsetTop - 60));
  await p.waitForTimeout(300);
});
await shot("state-copied-and-focus-light", "/components/button", desktop, "light", async (p) => {
  await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  const copy = p.getByRole("button", { name: "Copy Button code" });
  await copy.focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(200);
});
await shot("state-focus-sidebar-dark", "/introduction", desktop, "dark", async (p) => {
  await p.getByRole("link", { name: "Colour" }).first().focus();
  await p.keyboard.press("Tab");
  await p.waitForTimeout(100);
});
await shot("state-swatch-copied-light", "/foundations/colour", desktop, "light", async (p) => {
  await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await p.getByRole("button", { name: /Copy primary-600 value/ }).click();
  await p.waitForTimeout(150);
});

await browser.close();
