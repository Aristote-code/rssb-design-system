// Guide panel (the helper's home) checks, run on their own:
//   node scripts/tests/guide-panel.test.mjs http://localhost:3330
// The brain the build may name (NEXT_PUBLIC_HELPER_URL, port 3341) is never reached: every call to it
// is answered by a scripted fake here, or fails (the rule-based helper). The launcher opens the panel by
// press and keyboard; focus goes in and comes back; Escape; not modal (the page behind is pressable);
// sizes at 1440 and 390 (the bottom sheet); the four tabs and their content; search filters and a result
// starts a goal; a flow starts from Help; the Updates dot appears and clears; Messages shows the
// exchange; no layout shift; absent on /screens/*; contrast and axe on both surfaces and both themes.
// The leap: the orb sampled every frame from Enter to the first target (one element, no jump, the
// panel gone before it lands, the beam and the bubble only after), and coming home; reduced motion
// shows no in-between places. Part B: Show me after an answer; the Radio example's bubble clear of the
// page's controls and text; I'll stay keeps the goal quietly; idle parks and stays; the speaker control
// goes away when the voice is refused.
import { DOCS, base, check, done, loadPlaywright, registryUsesPreset, screenRoutes, section } from "./_lib.mjs";

console.log(`server ${base}`);
section("SOURCE");
await registryUsesPreset("guide-panel");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
void DOCS;

const LAUNCHER = '[data-rssb="guide"] [data-part="launcher"]';
const PANEL = '[data-rssb="guide"] [data-part="panel"]';
const ORB = '[data-part="orb-wrap"]';
const SAY = '[data-part="cloud"] [data-part="say"]';
const BRAIN = /(localhost|127\.0\.0\.1):334\d/;
const POINT = (name) => `${name} is right here: give it a click.`;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

/** A page whose brain is a script ({ understand, answer, judge, speak }: body -> { status?, json }), or nothing (every call fails). */
async function fresh(url, { width = 1440, height = 900, colorScheme = "light", reducedMotion, script = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme, ...(reducedMotion ? { reducedMotion } : {}), ...(width < 640 ? { hasTouch: true } : {}) });
  const calls = [];
  await ctx.route(BRAIN, async (route) => {
    const req = route.request();
    if (!script) return route.abort();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const kind = new URL(req.url()).pathname.slice(1);
    calls.push(kind);
    const f = script[kind];
    const r = f ? f(JSON.parse(req.postData() ?? "{}")) : { json: { fallback: true, reason: "no-script" } };
    await route.fulfill({ status: r.status ?? 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify(r.json) }).catch(() => {});
  });
  await ctx.addInitScript(() => {
    window.__said = [];
    new MutationObserver(() => {
      const live = document.querySelector('[data-rssb="guide"] [data-part="live"]');
      if (!live || live.__watched) return;
      live.__watched = true;
      new MutationObserver(() => {
        const t = live.textContent.trim();
        if (t) window.__said.push(t);
      }).observe(live, { childList: true, characterData: true, subtree: true });
    }).observe(document, { childList: true, subtree: true });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.waitForSelector(LAUNCHER);
  return { ctx, page, errors, calls };
}

const rect = (page, sel) => page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().toJSON() ?? null, sel);
const hit = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const say = (page, text, timeout = 15000) => page.waitForFunction(([sel, t]) => document.querySelector(sel)?.textContent?.trim() === t, [SAY, text], { timeout });
const panelOpen = (page) => page.waitForFunction((sel) => document.querySelector(sel)?.getAttribute("data-state") === "open" && !document.querySelector(sel).getAnimations().length, PANEL, { timeout: 5000 });
const panelGone = (page, timeout = 5000) => page.waitForFunction((sel) => !document.querySelector(sel), PANEL, { timeout });
const settled = (page) => page.waitForFunction((sel) => document.querySelector(sel).getAnimations().length === 0, ORB, { timeout: 8000 });
async function openPanel(page) {
  await page.click(LAUNCHER);
  await panelOpen(page);
  await settled(page);
}
async function askInPanel(page, text) {
  if (!(await page.$(PANEL))) await openPanel(page);
  const input = page.locator('[data-part="panel"] [data-part="ask"] input');
  await input.fill(text);
  await input.press("Enter");
}
/** The orb's centre against an element's centre. */
const centredOn = (page, sel) =>
  page.evaluate(([s, o]) => {
    const a = document.querySelector(o).getBoundingClientRect();
    const b = document.querySelector(s)?.getBoundingClientRect();
    return b ? Math.hypot(a.left + a.width / 2 - (b.left + b.width / 2), a.top + a.height / 2 - (b.top + b.height / 2)) : 999;
  }, [sel, ORB]);
/** Samples the orb (and the panel, beam and bubble) every frame for ms. */
const sample = (page, ms) =>
  page.evaluate((ms) => {
    const orb = document.querySelector('[data-part="orb-wrap"]');
    window.__samples = [];
    const t0 = performance.now();
    const tick = () => {
      const r = orb.getBoundingClientRect();
      const ring = document.querySelector('[data-part="spotlight"]');
      const cloud = document.querySelector('[data-part="cloud"]');
      window.__samples.push({
        t: performance.now() - t0,
        x: r.left,
        y: r.top,
        same: document.querySelector('[data-part="orb-wrap"]') === orb,
        panel: Boolean(document.querySelector('[data-part="panel"]')),
        ring: Boolean(ring && getComputedStyle(ring).display !== "none" && getComputedStyle(ring).visibility !== "hidden"),
        cloud: Boolean(cloud && getComputedStyle(cloud).visibility === "visible"),
      });
      if (performance.now() - t0 < ms) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, ms);
const samples = (page) => page.evaluate(() => window.__samples);
/** The largest move between two frames, the first and last frame it moved, and the distinct places it stood. */
function motionOf(s) {
  let max = 0;
  let speed = 0;
  const moved = [];
  for (let i = 1; i < s.length; i++) {
    const d = Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
    max = Math.max(max, d);
    speed = Math.max(speed, d / Math.max(1, s[i].t - s[i - 1].t));
    if (d > 0.5) moved.push(s[i].t);
  }
  const places = new Set(s.map((p) => `${Math.round(p.x / 4)},${Math.round(p.y / 4)}`));
  return { max, speed, start: moved[0], end: moved.at(-1), places: places.size };
}
/**
 * A jump is speed, not distance per frame (a busy machine drops frames, and a dropped frame doubles one
 * step): a flight across a desktop window peaks near 5 pixels a millisecond; a teleport over one frame
 * would be 20 or more. Also never more than JUMP_MAX in one step, however late the frame.
 */
const JUMP_SPEED = 7;
const JUMP_MAX = 160;
const smooth = (m) => m.speed <= JUMP_SPEED && m.max <= JUMP_MAX;

/* ---- Opening, focus, Escape, not modal, sizes ---------------------------------------------------- */
section("THE LAUNCHER AND THE PANEL AT 1440");
{
  const { ctx, page, errors } = await fresh("/components/checkbox");
  const l = await rect(page, LAUNCHER);
  const vw = await page.evaluate(() => document.documentElement.clientWidth);
  check(Math.round(l.width) === 56 && Math.round(l.height) === 56, `the launcher is a 56 target (${Math.round(l.width)})`);
  check(vw - l.right <= 25 && 900 - l.bottom <= 25, "the launcher sits in the bottom end corner");
  check((await centredOn(page, '[data-part="seat"]')) < 2, "at rest the orb sits on the launcher's seat");
  check((await page.getAttribute(LAUNCHER, "aria-expanded")) === "false" && (await page.getAttribute(LAUNCHER, "aria-label")) === "Helper", 'the launcher is the button "Helper", collapsed');
  const before = await rect(page, "main h1");
  await openPanel(page);
  check((await page.getAttribute(PANEL, "role")) === "dialog" && (await page.getAttribute(PANEL, "aria-modal")) === "false" && (await page.getAttribute(PANEL, "aria-label")) === "Helper", 'the panel is a non-modal dialog named "Helper"');
  check((await page.getAttribute(LAUNCHER, "aria-expanded")) === "true", "the launcher says it is expanded");
  check(await page.evaluate(() => document.activeElement?.closest('[data-part="ask"]') !== null && document.activeElement.tagName === "INPUT"), "focus moves into the panel, to the ask field");
  const p = await rect(page, PANEL);
  check(p.width >= 380 && p.width <= 420 && p.height <= Math.min(640, 900 - 32) + 1, `about 400 wide and at most 640 tall (${Math.round(p.width)} x ${Math.round(p.height)})`);
  check(p.bottom < l.top, "the panel opens upward from the launcher");
  check((await centredOn(page, '[data-part="panel-orb"]')) < 2, "the orb rose into the panel's header");
  check((await page.getAttribute(`${ORB} button`, "inert")) !== null, "in the header the orb is not a control (the launcher is)");
  const after = await rect(page, "main h1");
  check(Math.abs(before.top - after.top) < 0.5 && Math.abs(before.left - after.left) < 0.5, "no layout shift of the page when it opens");
  check(!(await page.$('[data-part="scrim"], .bg-scrim')), "the page is not dimmed");
  const greet = await page.textContent('[data-part="greeting"]');
  check(greet === "How can I help?", `the greeting: "${greet}"`);
  const hc = await page.evaluate(() => {
    const h = document.querySelector('[data-part="panel-header"]').getBoundingClientRect();
    const o = document.querySelector('[data-part="panel-orb"]').getBoundingClientRect();
    return Math.abs(o.left + o.width / 2 - (h.left + h.width / 2));
  });
  check(hc < 2, "the orb and the greeting are centred in the header");
  await page.keyboard.press("Escape");
  await panelGone(page);
  check((await page.evaluate(() => document.activeElement?.getAttribute("data-part"))) === "launcher", "Escape closes it and focus returns to the launcher");
  await settled(page);
  check((await centredOn(page, '[data-part="seat"]')) < 2, "the orb drops back into its seat");
  await page.keyboard.press("Enter");
  await panelOpen(page);
  check(true, "Enter on the launcher opens it");
  await page.keyboard.press("Escape");
  await panelGone(page);
  await page.keyboard.press(" ");
  await panelOpen(page);
  check(true, "Space on the launcher opens it");
  await page.click('.docs-sidebar nav a[href="/components/radio"]');
  await page.waitForURL("**/components/radio");
  check(true, "not modal: a link on the page behind is still pressable");
  await panelGone(page).then(() => check(true, "the panel folds away when the page changes"), () => check(false, "the panel folds away when the page changes"));
  check(errors.length === 0, "no page errors", errors.slice(0, 2));
  await ctx.close();
}

/* ---- The tabs ---------------------------------------------------------------------------------- */
section("THE FOUR TABS");
{
  const { ctx, page } = await fresh("/components/checkbox");
  await page.evaluate(() => localStorage.removeItem("rssb-guide-updates-seen"));
  await page.reload({ waitUntil: "networkidle" });
  await openPanel(page);
  const tabs = await page.$$eval('[data-part="panel"] [role="tab"]', (b) => b.map((x) => x.lastElementChild.textContent.trim()));
  check(JSON.stringify(tabs) === JSON.stringify(["Home", "Messages", "Help", "Updates"]), `tabs: ${tabs.join(", ")}`);
  const rows = await page.$$eval('[data-part="panel"] [data-part="suggestions"] button', (b) => b.map((x) => x.textContent.trim()));
  check(rows.length === 3 && /^Install this/.test(rows[0]), `Home: three suggestions for this page (${rows.map((r) => r.split(/(?=[A-Z])/)[0]).join(" | ")})`);
  const results = await page.$$eval('[data-part="results"] button', (b) => b.length);
  check(results === 3, `Home: three search results before typing (${results})`);
  check(Boolean(await page.$('[data-part="updates-dot"]')), "the Updates tab shows a dot for something new");
  const marker0 = await rect(page, '[data-part="tab-marker"]');
  await page.click('[role="tab"][data-tab="messages"]');
  await page.waitForTimeout(400);
  const marker1 = await rect(page, '[data-part="tab-marker"]');
  check(marker1.left > marker0.left + 40, "the active tab's marker slides to the new tab");
  check((await page.textContent('[data-part="messages-empty"]'))?.startsWith("Nothing yet"), "Messages: an empty state in one line");
  await page.click('[role="tab"][data-tab="help"]');
  const flows = await page.$$eval('[data-part="flows"] button', (b) => b.map((x) => x.textContent.trim()));
  check(flows.length === 10 && flows.some((f) => f.startsWith("Set up my AI tools")), `Help: the ten flows (${flows.length})`);
  check(Boolean(await page.$('a[href="/components/guide#what-it-notices"]')), 'Help: "What the helper notices" links to the Guide page');
  await page.click('[role="tab"][data-tab="updates"]');
  const ups = await page.$$eval('[data-part="update"]', (b) => b.map((x) => x.textContent.trim()));
  check(ups.length >= 5 && ups.every((u) => /2026/.test(u)), `Updates: ${ups.length} entries with dates`);
  await page.waitForTimeout(200);
  check(!(await page.$('[data-part="updates-dot"]')), "opening Updates clears the dot");
  await page.reload({ waitUntil: "networkidle" });
  await openPanel(page);
  check(!(await page.$('[data-part="updates-dot"]')), "and it stays cleared (remembered)");
  await page.focus('[role="tab"][aria-selected="true"]');
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(100);
  check((await page.evaluate(() => document.activeElement?.getAttribute("data-tab"))) === "messages", "arrow keys move between the tabs");
  await ctx.close();
}

/* ---- Search and Help start goals; the leap --------------------------------------------------------- */
section("SEARCH STARTS A GOAL, AND THE LEAP");
{
  const { ctx, page } = await fresh("/introduction");
  await openPanel(page);
  await page.fill('[data-part="search"]', "rad");
  const res = await page.$$eval('[data-part="results"] button', (b) => b.map((x) => x.textContent.trim()));
  check(res.some((r) => r.startsWith("Radio")), `typing filters the whole site live (${res.length} results, ${res[0]?.split(/(?=[A-Z])/)[0]})`);
  const before = await page.evaluate(() => document.querySelector('[data-part="results"]').getBoundingClientRect().height);
  await page.fill('[data-part="search"]', "zzzz");
  const after = await page.evaluate(() => document.querySelector('[data-part="results"]').getBoundingClientRect().height);
  check(Math.abs(before - after) < 1, "no results keeps the same room (no jump)");
  await page.fill('[data-part="search"]', "radio");
  await sample(page, 3500);
  await page.click('[data-part="results"] button:has-text("Radio")');
  await say(page, POINT("Radio"));
  await page.waitForTimeout(300);
  const s = await samples(page);
  const m = motionOf(s);
  check(s.every((p) => p.same), "one orb element from the press to the target");
  check(smooth(m), `no jump: at most ${m.speed.toFixed(1)} px/ms, ${Math.round(m.max)} px between two frames`);
  const lastPanel = s.filter((p) => p.panel).at(-1)?.t ?? 0;
  check(lastPanel < m.end, `the panel is gone (${Math.round(lastPanel)} ms) before the orb lands (${Math.round(m.end)} ms)`);
  const firstRing = s.find((p) => p.ring)?.t ?? Infinity;
  const firstCloud = s.find((p) => p.cloud)?.t ?? Infinity;
  check(firstRing >= m.end - 20 && firstCloud >= m.end - 20, `the beam (${Math.round(firstRing)}) and the bubble (${Math.round(firstCloud)}) appear only after it lands`);
  check(m.end - m.start > 250, `one continuous movement (${Math.round(m.end - m.start)} ms in the air)`);
  // Coming home.
  await sample(page, 2500);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(2600);
  const h = motionOf(await samples(page));
  check(smooth(h), `coming home: no jump (at most ${h.speed.toFixed(1)} px/ms, ${Math.round(h.max)} px between two frames)`);
  check((await centredOn(page, '[data-part="seat"]')) < 2, "and it drops into its seat");
  // A flow from Help.
  await openPanel(page);
  await page.click('[role="tab"][data-tab="help"]');
  await page.click('[data-part="flows"] button:has-text("Set up my AI tools")');
  await say(page, POINT("Installation"));
  check(true, "a flow starts from Help");
  await ctx.close();
}

section("MESSAGES; OPENING THE PANEL MID-GOAL");
{
  const { ctx, page } = await fresh("/introduction");
  await askInPanel(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await settled(page);
  await openPanel(page);
  check((await page.getAttribute('[role="tab"][aria-selected="true"]', "data-tab")) === "messages", "opening the panel mid-goal shows Messages");
  check((await centredOn(page, '[data-part="panel-orb"]')) < 2, "the orb hopped back into the header");
  const goal = await page.textContent('[data-part="goal"]');
  check(/Checkbox/.test(goal) && /Keep going/.test(goal) && /Stop/.test(goal), "the goal at the top, with Keep going and Stop");
  const msgs = await page.$$eval('[data-part="messages"] li', (l) => l.map((x) => `${x.dataset.from}:${x.textContent.trim()}`));
  check(msgs[0]?.startsWith("person:") && msgs[0].includes("install checkboxes") && msgs.some((m) => m.includes(POINT("Checkbox"))), `the exchange, newest at the foot (${msgs.length} lines)`);
  const ring = await page.evaluate(() => getComputedStyle(document.querySelector('[data-part="spotlight"]')).opacity);
  check(Number(ring) < 0.5, `the beam stays on the target, faint (${ring})`);
  check(Boolean(await page.evaluate(() => sessionStorage.getItem("rssb-guide"))), "the goal is paused, not dropped");
  await page.click('[data-part="keep-going"]');
  await panelGone(page);
  await settled(page);
  const orb = await rect(page, ORB);
  const link = await rect(page, '.docs-sidebar nav a[href="/components/checkbox"]');
  check(Math.abs(orb.top + orb.height / 2 - (link.top + link.height / 2)) < 30 && !hit(orb, link), "Keep going: the orb flies back beside the target");
  await say(page, POINT("Checkbox"), 3000).then(() => check(true, "and the bubble is back"), () => check(false, "and the bubble is back"));
  await ctx.close();
}

section("REDUCED MOTION: NO IN-BETWEEN PLACES");
{
  const { ctx, page } = await fresh("/introduction", { reducedMotion: "reduce" });
  await sample(page, 6000);
  await openPanel(page);
  await askInPanel(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.waitForTimeout(300);
  const m = motionOf(await samples(page));
  check(m.places <= 3, `the orb is only ever in its seat, the header or beside the target (${m.places} places)`);
  check(!(await page.evaluate(() => document.querySelector('[data-part="squash"]')?.getAnimations().length)), "no squash");
  await ctx.close();
}

/* ---- The phone: a bottom sheet --------------------------------------------------------------------- */
section("390: THE BOTTOM SHEET");
{
  const { ctx, page } = await fresh("/introduction", { width: 390, height: 844 });
  await openPanel(page);
  const p = await rect(page, PANEL);
  check(Math.round(p.left) === 0 && Math.round(p.width) === 390 && Math.round(p.bottom) === 844, `full width at the foot (${Math.round(p.left)}, ${Math.round(p.width)})`);
  check(p.height <= 844 * 0.85 + 1, `at most 85% of the height (${Math.round(p.height)})`);
  check(Boolean(await page.$('[data-part="handle"]')), "a grab handle");
  check(!(await page.isVisible(LAUNCHER)), "the launcher steps aside under the open sheet (it would cover the tab bar)");
  check(await page.isVisible('[data-part="panel"] button[aria-label="Close the helper"]'), "a close control (the launcher is under the sheet)");
  const overflow = await page.evaluate(() => document.querySelector('[data-part="panel"]').scrollWidth - document.querySelector('[data-part="panel"]').clientWidth);
  check(overflow <= 0, "nothing runs off the side");
  await askInPanel(page, "install checkboxes");
  await say(page, "Open the menu first: it's right here.");
  await panelGone(page);
  check(true, "asking leaps out to the menu button and the sheet folds");
  await ctx.close();
}

section("LONG WORDS WRAP");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + "/components/guide-panel/fixtures", { waitUntil: "networkidle" });
  const r = await page.evaluate(() => {
    const p = document.querySelector('[data-panels="long"] [data-part="panel"]');
    const g = p.querySelector('[data-part="greeting"]').getBoundingClientRect();
    return { over: p.scrollWidth - p.clientWidth, lines: Math.round(g.height / parseFloat(getComputedStyle(p.querySelector('[data-part="greeting"]')).lineHeight)) };
  });
  check(r.over <= 0 && r.lines >= 2, `a long French greeting wraps (${r.lines} lines) and nothing overflows`);
  check((await page.$$('[data-rssb="guide"] [data-part="launcher"]')).length === 0, "no live helper on fixtures");
  await ctx.close();
}

/* ---- Contrast and axe, both surfaces and both themes ---------------------------------------------- */
section("CONTRAST AND AXE");
{
  const lum = (c) => {
    const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => {
      const x = Number(v) / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  for (const colorScheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme });
    const page = await ctx.newPage();
    await page.goto(base + "/components/guide-panel/fixtures", { waitUntil: "networkidle" });
    for (const surface of ["inverse", "raised"]) {
      const pairs = await page.evaluate((s) => {
        const root = document.querySelector(`[data-case="panel-${s}-home"] [data-part="panel"]`);
        const bgOf = (el) => {
          for (let e = el; e; e = e.parentElement) {
            const c = getComputedStyle(e).backgroundColor;
            if (c && !c.endsWith(", 0)") && c !== "transparent") return c;
          }
          return "rgb(255, 255, 255)";
        };
        const out = [];
        for (const el of root.querySelectorAll('[data-part="greeting"], [data-part="suggestions"] button span span, h3, [role="tab"] span')) {
          if (!el.textContent.trim() || el.children.length || el.closest(".sr-only")) continue;
          out.push({ t: el.textContent.trim().slice(0, 24), fg: getComputedStyle(el).color, bg: bgOf(el) });
        }
        return out;
      }, surface);
      const worst = pairs.map((p) => ({ ...p, r: ratio(p.fg, p.bg) })).sort((a, b) => a.r - b.r)[0];
      check(worst && worst.r >= 4.5, `${colorScheme}, ${surface} surface: every text pair 4.5:1 or more (lowest ${worst?.r.toFixed(2)} on "${worst?.t}")`);
    }
    await ctx.close();
    if (process.env.AXE_PATH) {
      // The Guide panel page: both surfaces and every tab as still samples, with the live helper.
      const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme });
      await c2.route(BRAIN, (r) => r.abort());
      const p2 = await c2.newPage();
      await p2.goto(base + "/components/guide-panel", { waitUntil: "networkidle" });
      // The samples fade in: measure contrast only once every finite animation has ended.
      await p2.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity), null, { timeout: 5000 }).catch(() => {});
      await p2.addScriptTag({ path: process.env.AXE_PATH });
      const a = await p2.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((x) => `${x.id}: ${x.nodes[0]?.target}`));
      check(a.length === 0, `axe ${colorScheme}: the Guide panel page (both surfaces, every tab)`, a);
      await c2.close();
    }
  }
  if (process.env.AXE_PATH) {
    for (const colorScheme of ["light", "dark"]) {
      const { ctx, page } = await fresh("/components/checkbox", { colorScheme });
      await openPanel(page);
      await page.addScriptTag({ path: process.env.AXE_PATH });
      const a = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((x) => `${x.id}: ${x.nodes[0]?.target}`));
      check(a.length === 0, `axe ${colorScheme}: the page with the panel open`, a);
      await ctx.close();
    }
  } else console.log("skip  axe: AXE_PATH not set");
}

section("NOT ON SCREENS");
{
  const url = screenRoutes()[0]?.url;
  if (url) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(base + url, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    check((await page.$$(LAUNCHER)).length === 0, `no launcher on ${url}`);
    await ctx.close();
  }
}

/* ---- Part B ------------------------------------------------------------------------------------------ */
section("B1: SHOW ME AFTER AN ANSWER");
{
  const ANSWER = "Use a Checkbox to let someone pick several options.";
  const { ctx, page } = await fresh("/introduction", {
    script: {
      understand: () => ({ json: { intent: "question", say: "" } }),
      answer: () => ({ json: { known: true, say: ANSWER, target: "/components/checkbox" } }),
      speak: () => ({ status: 502, json: { error: "provider 400" } }),
    },
  });
  await askInPanel(page, "what lets someone pick several options?");
  await page.waitForFunction((t) => document.querySelector('[data-part="panel"] [data-part="note"]')?.textContent === t, ANSWER, { timeout: 8000 });
  const offer = await page.$$eval('[data-part="panel"] [data-part="offer"] button', (b) => b.map((x) => x.textContent.trim()));
  check(offer.length === 1 && offer[0].startsWith("Show me"), `the answer is followed by "Show me" (${offer.join(", ")})`);
  await page.click('[data-part="panel"] [data-part="offer"] button');
  await say(page, POINT("Checkbox"));
  check(true, "pressing it starts the goal");
  await openPanel(page);
  check(Boolean(await page.$('[data-part="messages"] [data-part="show-me"]')), 'Messages keeps the "Show me" where it offered');
  await ctx.close();
}

section("B2: THE RADIO EXAMPLE: THE BUBBLE CLEAR OF THE PAGE'S CONTROLS AND TEXT");
{
  const { ctx, page } = await fresh("/introduction");
  await askInPanel(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.evaluate(() => window.next.router.push("/components/radio"));
  await say(page, "This is the Radio page, not Checkbox. Want me to take you back?");
  await settled(page);
  await page.waitForTimeout(400);
  const clash = await page.evaluate(() => {
    const boxes = ["[data-part=\"cloud\"]", "[data-part=\"orb-wrap\"]"].map((s) => document.querySelector(s).getBoundingClientRect());
    const near = (r) => Math.abs(r.top - boxes[0].top) < 400;
    const things = [...document.querySelectorAll("main a[href], main button, main [role='tab'], main input, main h1, main h2")].filter((e) => e.getClientRects().length && near(e.getBoundingClientRect()));
    const h1 = document.querySelector("main h1");
    const firstP = [...document.querySelectorAll("main p")].find((p) => h1.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING && p.getClientRects().length);
    const words = [];
    if (firstP) {
      const range = document.createRange();
      range.selectNodeContents(firstP);
      words.push(...range.getClientRects());
    }
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    return [...things.map((e) => ({ name: (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 30), r: e.getBoundingClientRect() })), ...words.map((r) => ({ name: "first paragraph", r }))].filter((t) => boxes.some((b) => hit(b, t.r))).map((t) => t.name);
  });
  check(clash.length === 0, `the bubble and the orb cover no control, heading or first paragraph beside them (${clash.join(", ") || "none"})`);
  await ctx.close();
}

section("B3: I'LL STAY KEEPS THE GOAL, QUIETLY");
{
  const { ctx, page } = await fresh("/introduction");
  await askInPanel(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.click('.docs-sidebar nav a[href="/components/radio"]');
  await say(page, "That's Radio, not Checkbox. Want me to take you back?");
  await page.click('[data-part="replies"] button:has-text("I\'ll stay")');
  await say(page, "No problem. I'm here if you need me.");
  await page.waitForTimeout(3200);
  check(Boolean(await page.evaluate(() => sessionStorage.getItem("rssb-guide"))), "I'll stay keeps the goal");
  check(!(await page.$('[data-part="cloud"]')) || !(await page.isVisible('[data-part="cloud"]')), "and goes quiet");
  await page.goBack();
  await page.waitForURL("**/introduction");
  await page.waitForTimeout(2500);
  const nag = await page.$('[data-part="cloud"]');
  check(!nag || !(await nag.isVisible()), "it does not speak up on the next move");
  await page.click('.docs-sidebar nav a[href="/components/checkbox"]');
  await page.waitForFunction(() => window.__said.includes("Welcome back."), null, { timeout: 8000 }).then(
    () => check(true, 'coming back on track: "Welcome back." once'),
    () => check(false, 'coming back on track: "Welcome back." once'),
  );
  await ctx.close();
}

section("B4: IDLE PARKS AND STAYS");
{
  const { ctx, page } = await fresh("/introduction");
  await askInPanel(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.mouse.move(700, 450);
  await say(page, "Still want Checkbox?", 16000);
  await page.waitForTimeout(13500);
  const s = await page.evaluate(() => ({ home: document.querySelector('[data-part="orb-wrap"]').dataset.home, goal: Boolean(sessionStorage.getItem("rssb-guide")), cloud: Boolean(document.querySelector('[data-part="cloud"]')) }));
  check(s.home === "page" && s.goal && !s.cloud, `after one nudge it parks quietly near the content and keeps the goal (${JSON.stringify(s)})`);
  await ctx.close();
}

section("B5: THE SPEAKER CONTROL ONLY WHEN SPEAKING IS AVAILABLE");
{
  const { ctx, page, calls } = await fresh("/introduction", {
    script: { understand: () => ({ json: { fallback: true, reason: "test" } }), judge: () => ({ json: { fallback: true } }), speak: () => ({ status: 502, json: { error: "provider 400" } }) },
  });
  await askInPanel(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.waitForFunction(() => !document.querySelector('[data-part="cloud"] [data-part="sound"]'), null, { timeout: 5000 }).then(
    () => check(calls.includes("speak"), "the provider refused the voice: the speaker control is gone, with no error"),
    () => check(false, "the provider refused the voice: the speaker control is gone, with no error"),
  );
  await ctx.close();
}

await browser.close();
done("Guide panel");
