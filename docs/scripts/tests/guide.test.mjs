// Guide (the helper) checks, run by npm run test:components or on its own:
//   node scripts/tests/guide.test.mjs http://localhost:3330
// The helper is an assistant with a goal, not a tour. The owner's sentence end to end at 1440 and
// 390 ("I need to install checkboxes": the menu item ringed with the orb and the cloud beside it,
// never over it, no step count; the click; the Installation heading; the copy control; one line;
// home). Wandering: a wrong item (the orb comes beside it, names it, offers Show me / I'll stay
// here), a near miss, a wrong page, no nagging after I'll stay here, another route on the way, a
// new request mid-way, replies (where am I, take me there, stop), no chasing a moving pointer, the
// idle nudge then home. Also: already on the page, the request shapes understand.ts supports,
// Escape, a reload mid-way, reduced motion, keyboard only, the live region, absent on /screens/*
// and fixtures, axe with the helper open.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe as axePage, base, check, done, loadPlaywright, noConsoleErrors, registryUsesPreset, screenRoutes, section } from "./_lib.mjs";

console.log(`server ${base}`);
section("SOURCE");
await registryUsesPreset("guide");
{
  const app = readFileSync(path.join(DOCS, "components", "helper", "DocsHelper.tsx"), "utf8");
  check(!/route\.ts|"use server"/.test(app), "the helper adds no server code under app/ (the site is a static export)");
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

/** The launcher (the helper's home, G11): the button "Helper" that opens the panel. */
const ORB = '[data-rssb="guide"] button[aria-label="Helper"]';
/** The orb itself: a control while it is out helping (pressing it opens the reply field); its state is data-state. */
const ORBB = '[data-rssb="guide"] [data-part="orb-wrap"] button';
const SAY = '[data-part="cloud"] [data-part="say"]';

/** A fresh page with a recorder of everything the live region says. */
async function fresh(url, { width = 1440, height = 900, colorScheme = "light", reducedMotion } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme, ...(reducedMotion ? { reducedMotion } : {}), ...(width < 640 ? { hasTouch: true } : {}) });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  // A build may name the helper's brain (NEXT_PUBLIC_HELPER_URL): never reach it here; every call fails and the helper is rule-based.
  await ctx.route(/(localhost|127\.0\.0\.1):334\d/, (r) => r.abort());
  await ctx.addInitScript(() => {
    window.__said = [];
    const watch = () => {
      const live = document.querySelector('[data-rssb="guide"] [data-part="live"]');
      if (!live || live.__watched) return;
      live.__watched = true;
      new MutationObserver(() => {
        const t = live.textContent.trim();
        if (t) window.__said.push(t);
      }).observe(live, { childList: true, characterData: true, subtree: true });
    };
    new MutationObserver(watch).observe(document, { childList: true, subtree: true });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.waitForSelector(ORB);
  return { ctx, page, errors };
}

async function ask(page, text) {
  await page.click(ORB);
  const input = page.locator('[data-part="ask"] input');
  await input.waitFor();
  await input.fill(text);
  await input.press("Enter");
}

const say = (page, text, timeout = 15000) => page.waitForFunction(([sel, t]) => document.querySelector(sel)?.textContent?.trim() === t, [SAY, text], { timeout });
const rect = (page, sel) => page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().toJSON() ?? null, sel);
const hit = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const inWindow = (r, vw, vh) => r && r.left >= 0 && r.top >= 0 && r.right <= vw && r.bottom <= vh;

/** Orb and cloud beside the target: no overlap, all on screen, the ring around the target. */
async function beside(page, targetSel, label, { tight = false } = {}) {
  await page.waitForTimeout(250);
  const vw = await page.evaluate(() => document.documentElement.clientWidth);
  const vh = await page.evaluate(() => window.innerHeight);
  const t = await rect(page, targetSel);
  const tt = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = document.createRange();
    r.selectNodeContents(el);
    const b = r.getBoundingClientRect();
    return b.width ? b.toJSON() : null;
  }, targetSel);
  const orb = await rect(page, '[data-part="orb-wrap"]');
  const cloud = await rect(page, '[data-part="cloud"]');
  const ring = await rect(page, '[data-part="spotlight"]');
  check(Boolean(t) && inWindow(t, vw, vh), `${label}: the target is in view`, [JSON.stringify(t)]);
  // A heading as wide as the page is pointed at by its words (tight): the orb sits after them.
  const box = tight && tt ? tt : t;
  check(!hit(orb, box) && !hit(orb, tt), `${label}: the orb is beside the target, not over it`, [JSON.stringify({ orb, box })]);
  check(!hit(cloud, box) && !hit(cloud, tt), `${label}: the cloud does not cover the target`, [JSON.stringify({ cloud, box })]);
  check(!hit(cloud, orb), `${label}: the cloud does not cover the orb`);
  check(inWindow(orb, vw, vh) && inWindow(cloud, vw, vh), `${label}: the orb and the cloud are on screen`, [JSON.stringify({ orb, cloud, vw, vh })]);
  const near = t && orb && Math.min(Math.abs(orb.left - t.right), Math.abs(t.left - orb.right), Math.abs(orb.top - t.bottom), Math.abs(t.top - orb.bottom), tt ? Math.abs(orb.left - tt.right) : 999) <= 16;
  check(Boolean(near), `${label}: the orb sits next to the target (8 to 12 away)`, [JSON.stringify({ orb, t, tt })]);
  const ringed = ring && box && ring.left <= box.left && ring.right >= box.right && ring.top <= box.top + 1 && ring.bottom >= box.bottom - 1;
  check(Boolean(ringed), `${label}: the ring is around the target`, [JSON.stringify({ ring, t })]);
  const beam = await page.evaluate(() => {
    const r = document.querySelector('[data-part="spotlight"]');
    const cs = getComputedStyle(r);
    const light = document.querySelector('[data-part="beam-light"]');
    const bubble = document.querySelector('[data-part="bubble"]')?.getBoundingClientRect();
    return { pe: cs.pointerEvents, edge: cs.borderTopWidth, radius: parseFloat(cs.borderTopLeftRadius), moving: light.getAnimations({ subtree: true }).filter((a) => String(a.animationName ?? "").startsWith("beam-spin") && a.playState === "running").length, bubbleW: bubble?.width ?? 0 };
  });
  check(beam.pe === "none", `${label}: the beam never blocks the pointer`);
  check(beam.edge === "1px" && beam.radius <= 8 && beam.moving === 1, `${label}: the highlight is a 1 pixel edge, small radius (${beam.radius}), with a travelling light`);
  check(beam.bubbleW > 0 && beam.bubbleW <= 220.5, `${label}: the bubble is at most 220 wide (${Math.round(beam.bubbleW)})`);
}

/** Home: the orb on the launcher's seat, in the bottom end corner. */
const atHome = (page) =>
  page.evaluate(() => {
    const o = document.querySelector('[data-part="orb-wrap"]')?.getBoundingClientRect();
    const s = document.querySelector('[data-part="seat"]')?.getBoundingClientRect();
    return Boolean(o && s) && Math.hypot(o.left + o.width / 2 - (s.left + s.width / 2), o.top + o.height / 2 - (s.top + s.height / 2)) < 3 && document.documentElement.clientWidth - s.right <= 28;
  });
/** The goal is over: the orb at home, nothing stored, no ring. */
const waitHome = (page, timeout = 8000) =>
  page.waitForFunction(() => {
    const o = document.querySelector('[data-part="orb-wrap"]')?.getBoundingClientRect();
    const s = document.querySelector('[data-part="seat"]')?.getBoundingClientRect();
    const ring = document.querySelector('[data-part="spotlight"]');
    return o && s && Math.hypot(o.left + o.width / 2 - (s.left + s.width / 2), o.top + o.height / 2 - (s.top + s.height / 2)) < 3 && !sessionStorage.getItem("rssb-guide") && getComputedStyle(ring).display === "none" && document.querySelector('[data-part="orb-wrap"]').getAnimations().length === 0;
  }, null, { timeout });
/**
 * The beam is light from behind: nothing is drawn over the target. A grid of points inside its box
 * looks the same at every frame and the same as with no helper; just outside its edge, the light is there.
 */
async function insideUntouched(page, link, label) {
  {
    const r = await rect(page, link);
    const clip = { x: Math.floor(r.left) - 6, y: Math.floor(r.top) - 6, width: Math.ceil(r.width) + 12, height: Math.ceil(r.height) + 12 };
    const grab = async () => {
      const png = await page.screenshot({ clip });
      return page.evaluate(async ({ b64, w, h }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = new OffscreenCanvas(img.width, img.height);
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        const k = img.width / w;
        const px = (x, y) => Array.from(g.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data.slice(0, 3)).join(",");
        const inside = [];
        for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) inside.push(px(6 + ((w - 12) * i) / 6, 6 + ((h - 12) * j) / 4));
        const ring = [px(w / 2, 3), px(w / 2, h - 3), px(3, h / 2), px(w - 3, h / 2)];
        return { inside, ring };
      }, { b64: png.toString("base64"), w: clip.width, h: clip.height });
    };
    const frames = [];
    for (let k = 0; k < 4; k++) {
      frames.push(await grab());
      await page.waitForTimeout(650);
    }
    await page.evaluate(() => document.querySelectorAll('[data-part="spotlight"]').forEach((el) => (el.style.visibility = "hidden")));
    const bare = await grab();
    await page.evaluate(() => document.querySelectorAll('[data-part="spotlight"]').forEach((el) => (el.style.visibility = "")));
    const same = frames.every((f) => JSON.stringify(f.inside) === JSON.stringify(bare.inside));
    check(same, `${label}: nothing is drawn over the target: 15 points inside it match the page without the helper, at 4 moments`);
    const lit = frames.some((f) => f.ring.some((p, i) => p !== bare.ring[i]));
    check(lit, `${label}: just outside the target's edge, the light is there`);
  }
}

const POINT = (name) => `${name} is right here: give it a click.`;
const sidebarLink = (href) => `.docs-sidebar nav a[href="${href}"]`;

/* ---- The owner's sentence, 1440 and 390 --------------------------------------------------------- */
for (const width of [1440, 390]) {
  section(`"I need to install checkboxes" at ${width}`);
  const { ctx, page, errors } = await fresh("/introduction", { width, height: width < 640 ? 844 : 900 });
  check(await atHome(page), `${width}: the orb rests in the bottom end corner`);
  await page.click(ORB);
  const pills = await page.locator('[data-part="suggestions"] button').allTextContents();
  check(pills.length === 3, `${width}: pressing the launcher opens the panel with three suggestions`);
  check(await page.locator('[data-part="ask"] input').isVisible(), `${width}: and the field "What do you need?"`);
  check((await page.getAttribute(ORBB, "data-state")) === "listening", `${width}: the orb is listening while the panel is open`);
  await page.keyboard.press("Escape");
  await ask(page, "I need to install checkboxes");
  if (width < 1024) {
    await say(page, "Open the menu first: it's right here.");
    await beside(page, 'button[aria-label="Open navigation"]', `${width} open the menu`);
    await page.click('button[aria-label="Open navigation"]');
  }
  await say(page, POINT("Checkbox"));
  const link = width < 1024 ? 'dialog[open] nav a[href="/components/checkbox"]' : sidebarLink("/components/checkbox");
  await beside(page, link, `${width} menu item`, { tight: width < 1024 });
  await page.evaluate(() => (document.querySelector('[data-part="cloud"]').__first = true));
  await insideUntouched(page, link, `${width}`);
  check((await page.getAttribute(ORBB, "data-state")) === "pointing", `${width}: the orb is pointing`);
  check((await page.$$('[data-part="count"]')).length === 0 && !/\bof\b \d|Next/.test(await page.textContent('[data-part="cloud"]')), `${width}: no step count and no Next: one sentence and Stop`);
  check(await page.locator('[data-part="cloud"] button[aria-label="Stop helping"]').isVisible(), `${width}: the cloud has a small Stop`);
  await page.waitForTimeout(500);
  check(new URL(page.url()).pathname === "/introduction", `${width}: it waits: nothing happens without the click`);
  await page.click(link);
  await page.waitForURL("**/components/checkbox");
  check(true, `${width}: the click opens Checkbox`);
  await say(page, "Here's how to install it.");
  // On a phone the helper moves into the open menu drawer and back (a modal dialog is drawn on top
  // of everything), so there the same bubble is checked from here to the end.
  if (width >= 1024) check(await page.evaluate(() => document.querySelector('[data-part="cloud"]').__first === true), `${width}: one bubble for the whole exchange (the same element across pages and words)`);
  else await page.evaluate(() => (document.querySelector('[data-part="cloud"]').__first = true));
  await beside(page, "main #installation", `${width} Installation heading`, { tight: true });
  const copySay = await page.waitForFunction((sel) => /^Copy this (command, and you're set|file into your project)\.$/.test(document.querySelector(sel)?.textContent?.trim() ?? "") && document.querySelector(sel).textContent.trim(), SAY, { timeout: 15000 });
  const copyText = await copySay.jsonValue();
  check(true, `${width}: then "${copyText}"`);
  const copySel = await page.evaluate(() => {
    const h = document.querySelector("main #installation");
    const b = [...document.querySelectorAll('main button[aria-label^="Copy"]')].find((el) => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    b.setAttribute("data-test-copy", "");
    return "[data-test-copy]";
  });
  await beside(page, copySel, `${width} copy control`);
  check(await page.evaluate(() => document.querySelector('[data-part="cloud"]').__first === true), `${width}: the same bubble element while its words change`);
  await page.click(copySel);
  await say(page, "That's it. Anything else?");
  await waitHome(page);
  check(true, `${width}: done: one line, and the orb flies home`);
  const said = await page.evaluate(() => window.__said);
  const expected = [...(width < 1024 ? ["Open the menu first: it's right here."] : []), POINT("Checkbox"), "Here's how to install it.", copyText, "That's it. Anything else?"];
  check(JSON.stringify(said) === JSON.stringify(expected), `${width}: the live region says each sentence once, in order`, [JSON.stringify(said)]);
  check(errors.length === 0, `${width}: no page errors`, errors.slice(0, 2));
  await ctx.close();
}

/* ---- The beam in dark: nothing drawn over the target either ---------------------------------------- */
section("THE BEAM IN DARK");
{
  const { ctx, page } = await fresh("/introduction", { colorScheme: "dark" });
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.waitForTimeout(400);
  await insideUntouched(page, sidebarLink("/components/checkbox"), "dark 1440");
  await ctx.close();
}

/* ---- Astray: a wrong item, Show me, I'll stay here, a wrong page, a near miss --------------------- */
section("ASTRAY");
{
  const { ctx, page } = await fresh("/introduction");
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.click(sidebarLink("/components/radio"));
  await say(page, "That's Radio, not Checkbox. Want me to take you back?");
  await page.waitForTimeout(600);
  const radio = await rect(page, sidebarLink("/components/radio"));
  const orb = await rect(page, '[data-part="orb-wrap"]');
  const cloud = await rect(page, '[data-part="cloud"]');
  check(!hit(orb, radio) && !hit(cloud, radio), "a wrong menu item: the orb comes beside it, not over it, and its cloud does not cover it", [JSON.stringify({ orb, radio, cloud })]);
  check(Math.abs(orb.top + orb.height / 2 - (radio.top + radio.height / 2)) < 30, "the orb is level with the item that was pressed");
  const replies = await page.locator('[data-part="replies"] button').allTextContents();
  check(JSON.stringify(replies) === JSON.stringify(["Show me", "I'll stay"]), `two small replies: ${replies.join(", ")}`);
  const pr = await page.$$eval('[data-part="replies"] button', (bs) => bs.map((b) => b.getBoundingClientRect().toJSON()));
  check(pr.every((r) => Math.round(r.height) === 24) && Math.abs(pr[0].top - pr[1].top) < 1, `the replies are small pills, 24 high, side by side (${pr.map((r) => Math.round(r.height)).join(", ")})`);
  check((await page.$$('[data-part="spotlight"]')).length === 1 && (await page.evaluate(() => getComputedStyle(document.querySelector('[data-part="spotlight"]')).display)) === "none", "no ring while it talks about the wrong item");
  await page.click('[data-part="replies"] button:has-text("Show me")');
  await say(page, POINT("Checkbox"));
  await beside(page, sidebarLink("/components/checkbox"), "Show me points again");
  // A near miss: the item next to the target.
  const near = await page.evaluate(() => {
    const li = document.querySelector('.docs-sidebar nav a[href="/components/checkbox"]').closest("li");
    const n = li.nextElementSibling?.querySelector("a");
    n?.setAttribute("data-test-near", "");
    return n?.getAttribute("href");
  });
  await page.click("[data-test-near]");
  await say(page, "So close: Checkbox is just above.").then(() => check(true, `a near miss (${near}) is said lightly`), () => check(false, `a near miss (${near}) is said lightly`));
  await page.click('[data-part="replies"] button:has-text("I\'ll stay")');
  await say(page, "No problem. I'm here if you need me.");
  await page.waitForTimeout(2800);
  check(Boolean(await page.evaluate(() => sessionStorage.getItem("rssb-guide"))) && !(await page.$('[data-part="cloud"]')), "I'll stay here: one friendly line; it keeps the goal and goes quiet");
  await page.click(sidebarLink("/components/switch"));
  await page.waitForURL("**/components/switch");
  await page.waitForTimeout(2500);
  check(!(await page.$('[data-part="cloud"]')), "after I'll stay here it does not nag on the next wander");
  await page.keyboard.press("Escape");
  await waitHome(page);
  // A wrong page reached without a press on a link.
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.evaluate(() => window.next.router.push("/components/radio"));
  await say(page, "This is the Radio page, not Checkbox. Want me to take you back?").then(() => check(true, "a wrong page is said by name"), () => check(false, "a wrong page is said by name"));
  await page.click('[data-part="replies"] button:has-text("Show me")');
  await say(page, POINT("Checkbox"));
  check(true, "Show me from another page starts the way back from there");
  await ctx.close();
}

section("ON THE WAY BY ANOTHER ROUTE; A NEW REQUEST MID-WAY; REPLIES");
{
  const { ctx, page } = await fresh("/introduction");
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.click('button[aria-label="Quick search documentation"]');
  await page.waitForTimeout(600);
  check(!/not Checkbox/.test((await page.textContent('[data-part="cloud"]').catch(() => "")) ?? ""), "the search is another way there: not wandering");
  await page.keyboard.type("checkbox");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/components/checkbox");
  await say(page, "Here's how to install it.");
  check(true, "arriving by the search counts as on the way");
  await page.keyboard.press("Escape");
  await waitHome(page);

  await page.goto(base + "/introduction", { waitUntil: "networkidle" });
  await page.waitForSelector(ORB);
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.click(ORBB);
  await page.waitForSelector('[data-part="reply"] input');
  check(true, "pressing the orb mid-way opens the small reply field");
  await page.fill('[data-part="reply"] input', "where am I?");
  await page.press('[data-part="reply"] input', "Enter");
  await say(page, "This is the Introduction page. We're looking for Checkbox.");
  check(true, "where am I: it says the page and the goal");
  await page.click(ORBB);
  await page.fill('[data-part="reply"] input', "actually show me radio examples");
  await page.press('[data-part="reply"] input', "Enter");
  await say(page, POINT("Radio"));
  check(true, "a new request mid-way replaces the goal");
  await page.click(ORBB);
  await page.fill('[data-part="reply"] input', "take me there");
  await page.press('[data-part="reply"] input', "Enter");
  await page.waitForURL("**/components/radio");
  await say(page, "Here are the examples.");
  check(true, "a typed take me there is the one time it navigates for the person");
  await page.click(ORBB);
  await page.fill('[data-part="reply"] input', "stop");
  await page.press('[data-part="reply"] input', "Enter");
  await say(page, "No problem. I'm here if you need me.");
  await waitHome(page);
  check(true, "stop ends it gently");
  await ctx.close();
}

section("NO CHASING; IDLE");
{
  const { ctx, page } = await fresh("/introduction");
  await page.evaluate(() => {
    window.__flights = 0;
    const orig = Element.prototype.animate;
    Element.prototype.animate = function (kf, opts) {
      if (this.matches?.('[data-part="orb-wrap"]')) window.__flights++;
      return orig.call(this, kf, opts);
    };
  });
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.waitForTimeout(500);
  const before = await page.evaluate(() => window.__flights);
  const t0 = Date.now();
  let i = 0;
  while (Date.now() - t0 < 5000) {
    await page.mouse.move(400 + ((i * 37) % 700), 200 + ((i * 53) % 500), { steps: 2 });
    await page.waitForTimeout(60);
    i++;
  }
  const flights = (await page.evaluate(() => window.__flights)) - before;
  check(flights === 0, `a pointer that keeps moving for 5 seconds: the orb does not chase it (${flights} flights)`);
  await page.mouse.move(700, 450);
  const idle = await say(page, "Still want Checkbox?", 16000).then(() => true, () => false);
  check(idle, "about 12 seconds of nothing: one gentle nudge");
  await page.waitForTimeout(13500);
  const parked = await page.evaluate(() => ({ home: document.querySelector('[data-part="orb-wrap"]').dataset.home, goal: Boolean(sessionStorage.getItem("rssb-guide")), cloud: Boolean(document.querySelector('[data-part="cloud"]')) }));
  check(parked.home === "page" && parked.goal && !parked.cloud, `a second quiet spell: it parks quietly near the content and stays (${JSON.stringify(parked)})`);
  await ctx.close();
}

/* ---- Already on the page -------------------------------------------------------------------------- */
section("ALREADY ON THE PAGE");
{
  const { ctx, page } = await fresh("/components/checkbox");
  await page.click(ORB);
  // Each row is a title and a few words; the titles are the three suggestions.
  const pills = await page.$$eval('[data-part="suggestions"] button', (b) => b.map((x) => x.querySelector(".text-caption-medium")?.textContent.trim()));
  check(JSON.stringify(pills) === JSON.stringify(["Install this", "See examples", "Check accessibility"]), `component page suggestions: ${pills.join(", ")}`);
  await page.locator('[data-part="ask"] input').fill("install this");
  await page.locator('[data-part="ask"] input').press("Enter");
  await say(page, "Here's how to install it.");
  const said = await page.evaluate(() => window.__said);
  check(said[0] === "Here's how to install it.", "the menu is skipped: it starts at the section");
  await ctx.close();
}

/* ---- Requests: misspelt, plural, unknown, ambiguous ---------------------------------------------- */
section("REQUEST SHAPES");
{
  const { ctx, page } = await fresh("/introduction");
  const cases = [
    ["chekbox", "Checkbox"],
    ["check boxes", "Checkbox"],
    ["how do I use the date picker", "Date picker"],
    ["button props", "Button"],
    ["show me examples of tabs", "Tabs"],
    ["keyboard for modal", "Modal"],
    ["colours", "Colour"],
    ["set up my AI tools", "Installation"],
  ];
  for (const [text, name] of cases) {
    await ask(page, text);
    await say(page, POINT(name)).then(
      () => check(true, `"${text}" -> ${name}`),
      async () => check(false, `"${text}" -> ${name}`, [await page.evaluate(() => document.querySelector('[data-part="cloud"], [data-part="ask"]')?.textContent)]),
    );
    await page.keyboard.press("Escape");
    await waitHome(page).catch(() => {});
  }
  await ask(page, "banana bread");
  await page.waitForSelector('[data-part="note"]');
  const note = await page.textContent('[data-part="note"]');
  check(note === "I couldn't find that. Try the name of a component.", `an unknown request says so: "${note}"`);
  check((await page.getAttribute(ORBB, "data-state")) === "unsure", "and the orb looks unsure");
  await page.keyboard.press("Escape");
  await ask(page, "picker");
  await page.waitForFunction(() => document.querySelector('[data-part="note"]')?.textContent === "Which one did you mean?", null, { timeout: 5000 }).catch(() => {});
  const choices = await page.locator('[data-part="suggestions"] button').allTextContents();
  const note2 = await page.textContent('[data-part="note"]').catch(() => "");
  check(note2 === "Which one did you mean?" && choices.length >= 2 && choices.length <= 3, `an ambiguous request offers choices: ${choices.join(", ")}`);
  await ctx.close();
}

/* ---- Escape returns focus ----------------------------------------------------------------------------- */
section("ESCAPE");
{
  const { ctx, page } = await fresh("/introduction");
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.keyboard.press("Escape");
  await waitHome(page);
  check((await focused()) === "Helper", "Escape while it points at the menu stops it; focus is on the orb");
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.click(sidebarLink("/components/checkbox"));
  await say(page, "Here's how to install it.");
  await page.keyboard.press("Escape");
  await waitHome(page);
  check((await focused()) === "Helper", "Escape at the section stops it; focus is on the orb");
  await ask(page, "install this");
  await page.waitForFunction((sel) => /^Copy this/.test(document.querySelector(sel)?.textContent ?? ""), SAY, { timeout: 15000 });
  await page.keyboard.press("Escape");
  await waitHome(page);
  check((await focused()) === "Helper", "Escape at the copy control stops it; focus is on the orb");
  await ask(page, "install this");
  await say(page, "Here's how to install it.");
  await page.click('[data-part="cloud"] button[aria-label="Stop helping"]');
  await waitHome(page);
  check(true, "Stop in the cloud stops it");
  await ctx.close();
}

/* ---- Reload mid-plan ------------------------------------------------------------------------------- */
section("RELOAD MID-WAY");
{
  const { ctx, page } = await fresh("/introduction");
  await ask(page, "I need to install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.click(sidebarLink("/components/checkbox"));
  await say(page, "Here's how to install it.");
  await page.reload({ waitUntil: "networkidle" });
  const resumed = await page
    .waitForFunction((sel) => /^(Here's how to install it\.|Copy this)/.test(document.querySelector(sel)?.textContent?.trim() ?? ""), SAY, { timeout: 15000 })
    .then(() => true, () => false);
  check(resumed, "a full reload resumes the goal where it was");
  await page.keyboard.press("Escape");
  await page.evaluate(() => sessionStorage.setItem("rssb-guide", JSON.stringify({ plan: "go|/nowhere|", index: 3 })));
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  check((await page.evaluate(() => sessionStorage.getItem("rssb-guide"))) === null && !(await page.$('[data-part="cloud"]')), "a stored goal that no longer resolves ends cleanly");
  await ctx.close();
}

/* ---- Reduced motion -------------------------------------------------------------------------------- */
section("REDUCED MOTION");
{
  const { ctx, page } = await fresh("/introduction", { reducedMotion: "reduce" });
  await page.evaluate(() => {
    window.__moves = 0;
    const orig = Element.prototype.animate;
    Element.prototype.animate = function (kf, opts) {
      if (JSON.stringify(kf).includes("translate")) window.__moves++;
      return orig.call(this, kf, opts);
    };
  });
  await ask(page, "install checkboxes");
  await say(page, POINT("Checkbox"));
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({ moves: window.__moves, light: document.querySelector('[data-part="beam-light"]').getAnimations({ subtree: true }).length + document.querySelectorAll('[data-part="beam-light"] [data-beam]').length, lightShown: document.querySelector('[data-part="beam-light"]').getClientRects().length, edge: getComputedStyle(document.querySelector('[data-part="spotlight"]')).borderTopWidth, body: document.querySelector('[data-part="orb-body"]').getAnimations().length }));
  check(r.moves === 0, `no flight under reduced motion (${r.moves} moving animations)`);
  check(r.light === 0 && r.lightShown === 0 && r.edge === "1px", `the beam is its edge only: no travelling light (${r.light} animations)`);
  check(r.body === 0, `no breath or nudge under reduced motion (${r.body})`);
  await ctx.close();
}

/* ---- Keyboard only ------------------------------------------------------------------------------------ */
section("KEYBOARD ONLY");
{
  const { ctx, page } = await fresh("/introduction");
  let reached = false;
  for (let i = 0; i < 6 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Helper";
  }
  check(reached, "Tab reaches the launcher early (it comes before the side menu)");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.activeElement?.tagName === "INPUT" && document.activeElement.closest('[data-part="ask"]'));
  check(true, "Enter opens the panel with focus in the ask field");
  await page.keyboard.type("I need to install checkboxes");
  await page.keyboard.press("Enter");
  await say(page, POINT("Checkbox"));
  check((await page.evaluate(() => document.activeElement?.getAttribute("href"))) === "/components/checkbox", "focus moves to the ringed menu item");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/components/checkbox");
  await page.waitForFunction((sel) => /^Copy this/.test(document.querySelector(sel)?.textContent ?? ""), SAY, { timeout: 20000 });
  check((await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "")).startsWith("Copy"), "on the page, focus moves to the copy control");
  await page.keyboard.press("Enter");
  await waitHome(page);
  check(true, "Enter copies and the goal is done: keyboard only, start to end");
  await ctx.close();
}

/* ---- Where it is not ---------------------------------------------------------------------------------- */
section("NOT ON SCREENS, FIXTURES");
{
  const screens = screenRoutes();
  for (const url of [screens[0]?.url, "/components/guide/fixtures"].filter(Boolean)) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(base + url, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    check((await page.$$(ORB)).length === 0, `no helper on ${url}`);
    await ctx.close();
  }
}

/* ---- Layout untouched, console, axe ---------------------------------------------------------------- */
section("LAYOUT, CONSOLE, AXE");
{
  const { ctx, page } = await fresh("/components/button");
  const root = await page.evaluate(() => getComputedStyle(document.querySelector("[data-guide-root]")).display);
  check(root === "contents", "the helper's place in the page takes no room (display: contents)");
  await ctx.close();
}
await noConsoleErrors(browser, "/components/guide");
await noConsoleErrors(browser, "/components/guide/fixtures");
await axePage(browser, "/components/guide");
if (process.env.AXE_PATH) {
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await fresh("/components/checkbox", { colorScheme });
    await page.click(ORB);
    await page.waitForSelector('[data-part="ask"] input');
    // The panel grows out of the launcher (300 ms): check it once it has arrived, not mid-fade.
    await page.waitForFunction(() => !document.querySelector('[data-part="panel"]').getAnimations().length);
    await page.addScriptTag({ path: process.env.AXE_PATH });
    const a = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((x) => `${x.id}: ${x.nodes[0]?.target}`));
    check(a.length === 0, `axe ${colorScheme}: the page with the panel open`, a);
    await page.keyboard.press("Escape");
    await ask(page, "install this");
    await say(page, "Here's how to install it.");
    const b = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((x) => `${x.id}: ${x.nodes[0]?.target}`));
    check(b.length === 0, `axe ${colorScheme}: the page with the cloud and the ring`, b);
    await ctx.close();
  }
}

await browser.close();
done("Guide");
