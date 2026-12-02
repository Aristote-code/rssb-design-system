// The helper with its brain, in a real browser, the brain replaced by a scripted fake (so nothing
// depends on the network or the key). Needs a build made with NEXT_PUBLIC_HELPER_URL set (the fake
// answers there); without it the file says so and checks nothing else.
//   node scripts/tests/helper-flow.test.mjs http://localhost:3330 [http://localhost:3341]
// The owner's search case end to end (search "radio", open Radio, the helper comes and says the
// scripted off-track line, "Show me" leads to Checkbox); it stays after the first waypoint and is
// still there three waypoints later; a valid detour is not corrected; the recorder never holds text
// typed into an example field; nothing is recorded or sent while the helper rests; an id the page
// did not offer is dropped; a slow brain falls back within 3 seconds; one call in flight during a
// burst; "I'll stay here" silences it; the flow's end says so and it goes home.
import { base, check, done, loadPlaywright, section } from "./_lib.mjs";

// The default is the address docs/.env.local gives a local build; the fake catches every call to it,
// so a brain really running there is never reached.
const BRAIN = process.argv[3] ?? "http://localhost:3341";
console.log(`server ${base}, brain (faked) ${BRAIN}`);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const ORB = '[data-rssb="guide"] button[aria-label="Helper"]';
const SAY = '[data-part="cloud"] [data-part="say"]';
const OFF = "Radio lets people pick one. For several, it's Checkbox. Want me to take you?";
const MARK = "ZEBRA-7731";

/** A page whose brain is the fake: script.understand(body) and script.judge(body) return { json, delay }. */
async function fresh(url, script, { width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  const page = await ctx.newPage();
  const calls = [];
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
  await page.route(`${BRAIN}/**`, async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const kind = new URL(req.url()).pathname.slice(1);
    const body = JSON.parse(req.postData() ?? "{}");
    const call = { kind, body, at: Date.now(), raw: req.postData() ?? "" };
    calls.push(call);
    const { json, delay = 0 } = (script[kind] ?? (() => ({ json: { fallback: true, reason: "no-script" } })))(body, calls) ?? {};
    if (delay) await new Promise((r) => setTimeout(r, delay));
    await route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify(json) }).catch(() => {});
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.waitForSelector(ORB);
  return { ctx, page, calls, errors };
}
async function ask(page, text) {
  await page.click(ORB);
  const input = page.locator('[data-part="ask"] input');
  await input.waitFor();
  await input.fill(text);
  await input.press("Enter");
}
const say = (page, text, timeout = 15000) => page.waitForFunction(([sel, t]) => document.querySelector(sel)?.textContent?.trim() === t, [SAY, text], { timeout });
const sayLike = (page, re, timeout = 15000) => page.waitForFunction(([sel, src]) => new RegExp(src).test(document.querySelector(sel)?.textContent?.trim() ?? ""), [SAY, re.source], { timeout });
const rect = (page, sel) => page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().toJSON() ?? null, sel);
/** The orb is home: on the launcher's seat (the helper's panel, G11). */
const orbHome = (page) =>
  page.evaluate(() => {
    const o = document.querySelector('[data-part="orb-wrap"]').getBoundingClientRect();
    const s = document.querySelector('[data-part="seat"]')?.getBoundingClientRect();
    return Boolean(s) && Math.hypot(o.left + o.width / 2 - (s.left + s.width / 2), o.top + o.height / 2 - (s.top + s.height / 2)) < 3;
  });
const flowJson = (flow, thing) => ({ json: { intent: "flow", flow, thing, say: "" } });
const quietJudge = () => ({ json: { verdict: "on_track", sure: 0.9, speak: false, say: "", action: "nothing", target: null, replies: [], waypoint: null } });
const offJudge = (say = OFF, target = "menu:/components/checkbox") => ({ json: { verdict: "off_track", sure: 0.92, speak: true, say, action: "point", target, replies: ["Show me", "I'll stay"], waypoint: null } });

const probe = await fresh("/introduction", {});
const wired = await probe.page.evaluate(async (u) => {
  try {
    return Boolean(await fetch(`${u}/understand`, { method: "POST", body: "{}" }).then((r) => r.status));
  } catch {
    return false;
  }
}, BRAIN);
await probe.ctx.close();
check(wired, `the fake brain answers at ${BRAIN}`);

/* ---- The owner's search case ---------------------------------------------------------------- */
section("SEARCH RADIO, OPEN RADIO, THE HELPER CORRECTS");
{
  const { ctx, page, calls, errors } = await fresh("/introduction", {
    understand: () => flowJson("choose-component", "/components/checkbox"),
    judge: (body) => (body.page === "/components/radio" ? offJudge() : quietJudge()),
  });
  await ask(page, "let people pick several options");
  await say(page, "Checkbox is right here: give it a click.");
  check(calls[0]?.kind === "understand" && calls[0].body.text === "let people pick several options", "the request is understood by the brain (a flow: choose a component, Checkbox)");
  await page.click('button[aria-label="Quick search documentation"]');
  await page.locator('input[aria-label="Search pages"]').pressSequentially("radio", { delay: 60 });
  await page.waitForTimeout(900);
  await page.click('[role="listbox"][aria-label="Pages"] [role="option"]:has-text("Radio")');
  await page.waitForURL("**/components/radio");
  await say(page, OFF).then(
    () => check(true, `on Radio it says: "${OFF}"`),
    async () => check(false, "on Radio it says the off-track line", [await page.textContent(SAY).catch(() => "")]),
  );
  const judged = calls.filter((c) => c.kind === "judge");
  const lines = judged.at(-1)?.body.lines ?? [];
  check(lines.some((l) => /search "radio" shows: .*Radio/.test(l)) && lines.some((l) => /search result chosen: Radio/.test(l)) && lines.some((l) => /page \/introduction -> \/components\/radio via search result/.test(l)), "the judge was sent the search words, the result chosen and the page change", lines.slice(-6));
  check(judged.at(-1)?.body.goal?.flow === "choose-component" && judged.at(-1)?.body.targets.some((t) => t.id === "menu:/components/checkbox"), "with the goal and the closed list of targets");
  check(!(await orbHome(page)), "the helper came to the person (it is not at home)");
  const replies = await page.locator('[data-part="replies"] button').allTextContents();
  check(JSON.stringify(replies) === JSON.stringify(["Show me", "I'll stay"]), `two small replies: ${replies.join(", ")}`);
  await page.click('[data-part="replies"] button:has-text("Show me")');
  await say(page, "Checkbox is right here: give it a click.");
  // The side menu may still be easing its scroll to the item: read both once they are still.
  await page.waitForTimeout(400);
  const t = await rect(page, '.docs-sidebar nav a[href="/components/checkbox"]');
  const o = await rect(page, '[data-part="orb-wrap"]');
  check(Math.abs(o.top + o.height / 2 - (t.top + t.height / 2)) < 30, "Show me leads to Checkbox in the side menu", [JSON.stringify({ orb: o, item: t })]);
  check(errors.length === 0, "no page errors", errors.slice(0, 2));
  await ctx.close();
}

/* ---- With you for the whole flow ----------------------------------------------------------------- */
section("IT STAYS FOR THE WHOLE FLOW, AND SAYS WHEN IT IS DONE");
{
  const { ctx, page, calls } = await fresh("/introduction", { understand: () => flowJson("install-and-use", "/components/checkbox"), judge: quietJudge });
  await ask(page, "install checkboxes and use them");
  await say(page, "Checkbox is right here: give it a click.");
  await page.click('.docs-sidebar nav a[href="/components/checkbox"]');
  await page.waitForURL("**/components/checkbox");
  await say(page, "Here's how to install it.");
  check(!(await orbHome(page)), "after the first waypoint it is still with the person");
  await sayLike(page, /^Copy this/);
  const copy1 = await page.evaluate(() => {
    const h = document.querySelector("main #installation");
    const b = [...document.querySelectorAll('main button[aria-label^="Copy"]')].find((el) => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    b.setAttribute("data-test-copy1", "");
    return Boolean(b);
  });
  await page.click("[data-test-copy1]");
  // Between waypoints it waits at a calm place beside a section heading.
  const calm = await page
    .waitForFunction(() => {
      const o = document.querySelector('[data-part="orb-wrap"]').getBoundingClientRect();
      return [...document.querySelectorAll("main h2[id], main h1")].some((h) => {
        const r = document.createRange();
        r.selectNodeContents(h);
        const b = r.getBoundingClientRect();
        return Math.abs(o.top + o.height / 2 - (b.top + b.height / 2)) < 24 && o.left >= b.right - 1;
      });
    }, null, { timeout: 4000 })
    .then(() => true, () => false);
  check(copy1 && calm, "after the copy it waits beside a section heading in view, after its words");
  await say(page, "Here's how to use it.");
  check(!(await orbHome(page)), "three waypoints later it is still there");
  await sayLike(page, /^Copy this/);
  await page.evaluate(() => {
    const h = document.querySelector("main #usage");
    [...document.querySelectorAll('main button[aria-label^="Copy"]')].find((el) => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).setAttribute("data-test-copy2", "");
  });
  await page.click("[data-test-copy2]");
  await say(page, "Installed, and you've got the code to start. Anything else?").then(
    () => check(true, 'the end of the flow: "Installed, and you\'ve got the code to start. Anything else?"'),
    () => check(false, "the end of the flow is said"),
  );
  check(!(await orbHome(page)), "it says so where the person is");
  const overRail = await page.evaluate(() => {
    const o = document.querySelector('[data-part="orb-wrap"]').getBoundingClientRect();
    const c = document.querySelector('[data-part="cloud"]')?.getBoundingClientRect();
    return [...document.querySelectorAll(".docs-rail a, .docs-rail li")].some((el) => {
      const r = el.getBoundingClientRect();
      return [o, c].some((b) => b && r.width && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top);
    });
  });
  check(!overRail, "and neither the orb nor its bubble covers the On this page list");
  await page.waitForFunction(() => {
    const o = document.querySelector('[data-part="orb-wrap"]').getBoundingClientRect();
    const s = document.querySelector('[data-part="seat"]').getBoundingClientRect();
    return Math.hypot(o.left + o.width / 2 - (s.left + s.width / 2), o.top + o.height / 2 - (s.top + s.height / 2)) < 3 && !document.querySelector('[data-part="cloud"]');
  }, null, { timeout: 9000 });
  check(true, "then, after a quiet moment, it goes home");
  check(calls.filter((c) => c.kind === "judge").length === 0, "the happy path needs no judge call (the exact waypoints are judged on the page)");
  await ctx.close();
}

/* ---- A valid detour; the recorder's privacy; resting ---------------------------------------------- */
section("A VALID DETOUR; NOTHING TYPED IN AN EXAMPLE; NOTHING WHILE RESTING");
{
  const { ctx, page, calls } = await fresh("/components/input", {
    understand: () => flowJson("install-and-use", "/components/radio"),
    judge: () => ({ json: { verdict: "detour_ok", sure: 0.9, speak: false, say: "", action: "nothing", target: null, replies: [], waypoint: null } }),
  });
  // Resting: presses, typing, a page change: nothing recorded, nothing sent.
  await page.click('.docs-sidebar nav a[href="/components/button"]');
  await page.waitForURL("**/components/button");
  await page.goBack();
  await page.waitForURL("**/components/input");
  const field = page.locator('main input[type="text"]:visible, main input:not([type]):visible').first();
  await field.fill(`${MARK} rest`, { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(800);
  check(calls.length === 0, `while the helper rests, nothing is sent (${calls.length} requests)`);
  await ask(page, "install radio");
  await say(page, "Radio is right here: give it a click.");
  // Typing into an example's field on the page, then a moment worth judging.
  await page.evaluate(() => window.scrollTo(0, 0));
  const ex = page.locator('main input[type="text"]:visible, main input:not([type]):visible').first();
  const typed = await ex.fill(`${MARK} typed`, { timeout: 3000 }).then(() => true, () => false);
  check(typed, "typed a marker into an example's field");
  await page.waitForTimeout(400);
  await page.click('.docs-sidebar nav a[href="/components/switch"]');
  await page.waitForTimeout(2600);
  const judged = calls.filter((c) => c.kind === "judge");
  check(judged.length >= 1, `a press on another item is judged (${judged.length} judge calls)`, calls.map((c) => `${c.kind} ${new Date(c.at).toISOString().slice(17, 23)}`));
  check(calls.every((c) => !c.raw.includes(MARK)), "the marker typed into an example field is in no request the page sent");
  const lines = judged[0]?.body.lines ?? [];
  check(!lines.some((l) => /\/components\/button/.test(l)), "the recorder holds nothing from before the goal began", lines.slice(0, 4));
  if (typed) check(lines.some((l) => /typed in an example field/.test(l)), "it notes only that something was typed in an example field");
  check(!(await page.locator('[data-part="replies"]').count()) && !/not Radio|Want me/.test((await page.textContent(SAY).catch(() => "")) ?? ""), "a valid detour (the brain says detour_ok) is not corrected");
  await ctx.close();
}

/* ---- Invalid id, slow brain, one call in flight, I'll stay here ----------------------------------- */
section("AN ID NOT OFFERED; A SLOW BRAIN; A BURST; I'LL STAY HERE");
{
  const script = { understand: () => flowJson("install-and-use", "/components/checkbox"), judge: () => offJudge("EVIL LINE", "menu:/components/evil") };
  const { ctx, page, calls } = await fresh("/introduction", script);
  await ask(page, "install checkboxes");
  await say(page, "Checkbox is right here: give it a click.");
  await page.click('.docs-sidebar nav a[href="/components/radio"]');
  await say(page, "That's Radio, not Checkbox. Want me to take you back?").then(
    () => check(true, "an answer naming an id the page did not offer is dropped: the written reply instead"),
    async () => check(false, "an id not offered is dropped", [await page.textContent(SAY).catch(() => "")]),
  );
  check(!/EVIL/.test(await page.content()), "the dropped answer's words are nowhere on the page");
  await page.click('[data-part="replies"] button:has-text("Show me")');
  await say(page, "Checkbox is right here: give it a click.");

  // A slow brain: the written reply within 3 seconds.
  script.judge = () => ({ ...offJudge("TOO LATE"), delay: 6000 });
  await page.waitForTimeout(1600);
  const t0 = Date.now();
  await page.click('.docs-sidebar nav a[href="/components/combobox"]');
  const fellBack = await page.waitForFunction((sel) => /not Checkbox|just (above|below)/.test(document.querySelector(sel)?.textContent ?? ""), SAY, { timeout: 3000 }).then(() => true, () => false);
  check(fellBack, `a slow brain: the written reply within 3 seconds (${Date.now() - t0} ms)`);
  await page.click('[data-part="replies"] button:has-text("Show me")').catch(() => {});
  await say(page, "Checkbox is right here: give it a click.").catch(() => {});

  // A burst of presses: one call in flight, at least 1.5 s apart.
  script.judge = () => ({ ...quietJudge(), delay: 700 });
  await page.waitForTimeout(1600);
  const before = calls.length;
  let inFlight = 0;
  let most = 0;
  page.on("request", (r) => r.url().startsWith(BRAIN) && r.method() === "POST" && (inFlight++, (most = Math.max(most, inFlight))));
  page.on("requestfinished", (r) => r.url().startsWith(BRAIN) && r.method() === "POST" && inFlight--);
  page.on("requestfailed", (r) => r.url().startsWith(BRAIN) && r.method() === "POST" && inFlight--);
  for (let n = 0; n < 6; n++) {
    await page.locator('header button[aria-label="Dark theme"]:visible').first().click();
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(3500);
  const burst = calls.slice(before).filter((c) => c.kind === "judge");
  const gaps = burst.slice(1).map((c, i) => c.at - burst[i].at);
  check(most <= 1, `during a burst of presses, at most one call in flight (${most})`);
  check(gaps.every((g) => g >= 1400), `calls start at least 1.5 s apart (${burst.length} calls, gaps ${gaps.join(", ") || "none"})`);

  // I'll stay here: one friendly line, then it keeps the goal and judges silently: no words after.
  script.judge = () => offJudge();
  await page.waitForTimeout(1600);
  await page.click('.docs-sidebar nav a[href="/components/date-picker"]');
  await say(page, OFF);
  await page.click('[data-part="replies"] button:has-text("I\'ll stay")');
  await say(page, "No problem. I'm here if you need me.");
  await page.waitForFunction(() => !document.querySelector('[data-part="cloud"]'), null, { timeout: 8000 });
  await page.click('.docs-sidebar nav a[href="/components/switch"]');
  await page.waitForURL("**/components/switch");
  await page.waitForTimeout(2500);
  const quietCall = calls.filter((c) => c.kind === "judge").at(-1);
  check(!(await page.$('[data-part="cloud"]')) && Boolean(await page.evaluate(() => sessionStorage.getItem("rssb-guide"))), "after I'll stay here: the goal is kept, and no words");
  check(quietCall?.body.quiet === true, "it judges silently (the judge is told the person said they would carry on alone)");
  await ctx.close();
}

/* ---- Voice, through the same function (mocked) ------------------------------------------------- */
section("VOICE: AFTER A PRESS, NEVER THE SMALL REMARKS, MUTE REMEMBERED");
{
  // A tenth of a second of silence as a WAV file.
  const wav = (() => {
    const n = 1600;
    const b = Buffer.alloc(44 + n * 2);
    b.write("RIFF", 0);
    b.writeUInt32LE(36 + n * 2, 4);
    b.write("WAVEfmt ", 8);
    b.writeUInt32LE(16, 16);
    b.writeUInt16LE(1, 20);
    b.writeUInt16LE(1, 22);
    b.writeUInt32LE(16000, 24);
    b.writeUInt32LE(32000, 28);
    b.writeUInt16LE(2, 32);
    b.writeUInt16LE(16, 34);
    b.write("data", 36);
    b.writeUInt32LE(n * 2, 40);
    return b;
  })();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const spoken = [];
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
  await page.route(`${BRAIN}/**`, async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const kind = new URL(req.url()).pathname.slice(1);
    if (kind === "speak") {
      spoken.push(JSON.parse(req.postData() ?? "{}").text);
      return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "audio/wav" }, body: wav });
    }
    if (kind === "understand") return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify(flowJson("install-and-use", "/components/checkbox").json) });
    return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify(quietJudge().json) });
  });
  await page.goto(base + "/introduction", { waitUntil: "networkidle" });
  await page.waitForSelector(ORB);
  await page.waitForTimeout(800);
  check(spoken.length === 0, "nothing is spoken before the person presses anything");
  await ask(page, "install checkboxes");
  await say(page, "Checkbox is right here: give it a click.");
  await page.waitForTimeout(800);
  check(spoken.includes("Checkbox is right here: give it a click."), `after the press, the sentence is spoken (${spoken.length} sentence(s))`);
  check(!(await page.locator('[data-part="sound"]').count()) || (await page.getAttribute('[data-part="sound"]', "aria-label")) === "Mute the helper", "the bubble has a small mute control, on by default");
  await page.click('[data-part="sound"]');
  check((await page.evaluate(() => sessionStorage.getItem("rssb-guide-sound"))) === "off", "muting is remembered for the visit");
  const before = spoken.length;
  await page.click('.docs-sidebar nav a[href="/components/checkbox"]');
  await say(page, "Here's how to install it.");
  await page.waitForTimeout(800);
  check(spoken.length === before, "muted: no sentence is sent to be spoken");
  check(!spoken.some((t) => /^(Nice\.|Yes, that's it\.|Lovely\.|That's it\.|One sec\.|Opening it…|Nearly there\.|Here we are\.|We're here\.|This is it\.)$/.test(t)), `the small remarks are never spoken (${spoken.join(" | ")})`);
  await ctx.close();
}

await browser.close();
done("Helper with its brain");
