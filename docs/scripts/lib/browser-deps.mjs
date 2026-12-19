// Where the browser tests find Playwright and axe-core. Both are devDependencies of docs/
// (`npm ci` in docs/ installs them; `npx playwright install chromium` fetches the browser).
// Order: PLAYWRIGHT_PATH / AXE_PATH when set (an override), else the copy in docs/node_modules.
// Every script that drives a browser or runs axe imports these: the tests (scripts/tests/_lib.mjs),
// the runner, screenshots, the Figma scripts, the QA sweep and the checker (checker/src/render.mjs).
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const LOCAL_PLAYWRIGHT = path.join(DOCS, "node_modules", "playwright");
const LOCAL_AXE = path.join(DOCS, "node_modules", "axe-core", "axe.min.js");

const NO_PLAYWRIGHT = "Playwright not found. Run `npm ci` in docs/ (then `npx playwright install chromium`), or set PLAYWRIGHT_PATH to a playwright package folder.";
const NO_AXE = "axe-core not found. Run `npm ci` in docs/, or set AXE_PATH to axe-core's axe.min.js.";

/** The playwright package folder: PLAYWRIGHT_PATH, else docs/node_modules/playwright. Null when neither exists. */
export function playwrightPath() {
  const env = process.env.PLAYWRIGHT_PATH?.trim();
  if (env) return existsSync(path.join(env, "index.mjs")) ? env : null;
  return existsSync(path.join(LOCAL_PLAYWRIGHT, "index.mjs")) ? LOCAL_PLAYWRIGHT : null;
}

/** Import Playwright (see playwrightPath). Throws with the install command when it is missing. */
export async function loadPlaywright() {
  const p = playwrightPath();
  if (!p) throw new Error(process.env.PLAYWRIGHT_PATH ? `PLAYWRIGHT_PATH=${process.env.PLAYWRIGHT_PATH} has no index.mjs. ${NO_PLAYWRIGHT}` : NO_PLAYWRIGHT);
  return import(pathToFileURL(path.join(p, "index.mjs")).href);
}

/** axe-core's axe.min.js: AXE_PATH, else docs/node_modules/axe-core/axe.min.js. Null when neither exists. */
export function axePath() {
  const env = process.env.AXE_PATH?.trim();
  if (env) return existsSync(env) ? env : null;
  return existsSync(LOCAL_AXE) ? LOCAL_AXE : null;
}

/** axePath(), or throw with the install command. */
export function requireAxePath() {
  const p = axePath();
  if (!p) throw new Error(process.env.AXE_PATH ? `AXE_PATH=${process.env.AXE_PATH} does not exist. ${NO_AXE}` : NO_AXE);
  return p;
}

/** The axe rule tags every check runs: WCAG 2.0, 2.1 and 2.2, levels A and AA. */
export const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * Per-element exceptions: a rule result dropped only on elements that match the selector, each with
 * its reason. No rule is ever switched off for a whole page. Keep this list short and every reason true.
 */
export const AXE_EXCEPTIONS = [
  {
    rule: "label-content-name-mismatch",
    selector: '[data-rssb="user-chip"]',
    reason: "UserChip is named by the person's name, its visible label; the role and organisation under it describe it (aria-describedby), as specs/user-chip.md sets out",
  },
  {
    rule: "label-content-name-mismatch",
    selector: '[data-rssb="bottom-navigation"] [data-part="item"]',
    reason: "the count sits on the icon, before the label in the DOM; the name is the label then the count (\"Claims, 1 new\"), so voice control still finds the item by its label",
  },
  {
    rule: "label-content-name-mismatch",
    selector: '[data-rssb="top-bar-search"]',
    reason: "the name is the visible placeholder (\"Search\"); the shortcut chip beside it is exposed as aria-keyshortcuts, not as words of the name",
  },
  {
    rule: "label-content-name-mismatch",
    selector: '[data-rssb="document-viewer"] [data-part="thumbnail"]',
    reason: "a thumbnail is a miniature picture of the page, not a label; its name (\"Page 2\") holds the visible page number under it",
  },
  {
    rule: "label-content-name-mismatch",
    selector: '[data-rssb="dropdown-menu"] [role^="menuitem"][aria-describedby]',
    reason: "a menu item with a description is named by its label and described by the line under it (aria-describedby), as UserChip",
  },
  {
    rule: "target-size",
    selector: '[data-rssb="slider"]:has([data-part="input"]) [role="slider"]',
    reason: "two close thumbs of a range overlap; with input the number fields beside the track set the same values, WCAG 2.5.8's equivalent-control exception",
  },
];

/**
 * Drop the axe result nodes AXE_EXCEPTIONS allows. Each node carries `excepted`, set in the page
 * (no eval there, so a page with a strict CSP still runs it); see scripts/tests/_lib.mjs axeCheck.
 */
export const dropExceptions = (violations) =>
  violations.map((v) => ({ ...v, nodes: v.nodes.filter((n) => !n.excepted) })).filter((v) => v.nodes.length);
