// Member summary checks, run by npm run test:components.
// Fixtures: /components/member-summary/fixtures, one [data-case] per tone, no status, too many facts.
// Checks: the gradient surface (bg-gradient-brand, no edge, radius-xl, padding), the head (xl avatar, h2 name, status
// Badge with its dot in the tone's variant), the facts (<dl>, label caption-medium and value content-bold,
// both text-on-primary, tabular figures), two columns below lg and four from lg, the mask
// and Show / Hide (names, words read), Copy (clipboard, tick, announcement, whole value while
// masked), four facts at most; the real page (member home at 390); console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("member-summary");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIX = "/components/member-summary/fixtures";

const token = (page, t, prop = "color") =>
  page.evaluate(
    ([t, prop]) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style[prop] = `var(--rssb-${t})`;
      const c = getComputedStyle(d)[prop];
      d.remove();
      return c;
    },
    [t, prop],
  );

section("LOOK");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const gradient = await token(page, "gradient-brand", "backgroundImage");
  const onBrand = await token(page, "text-on-primary");
  const underline = await token(page, "shadow-brand-underline", "boxShadow");
  const r = await page.evaluate(() => {
    const s = document.querySelector('[data-case="default"] [data-rssb="member-summary"]');
    const cs = getComputedStyle(s);
    const name = s.querySelector('[data-part="name"]');
    const status = s.querySelector('[data-part="status"]');
    const fact = s.querySelector('[data-part="fact"]');
    const dt = fact.querySelector("dt");
    const dd = fact.querySelector("dd");
    const text = dd.querySelector('[data-part="text"]');
    return {
      tag: s.tagName,
      labelledBy: document.getElementById(s.getAttribute("aria-labelledby"))?.textContent,
      bg: cs.backgroundImage,
      border: cs.borderTopWidth,
      radius: cs.borderTopLeftRadius,
      pad: cs.paddingTop,
      shadow: cs.boxShadow,
      avatar: s.querySelector('[data-rssb="avatar"]').getBoundingClientRect().width,
      nameTag: name.tagName,
      nameSize: getComputedStyle(name).fontSize,
      nameWeight: getComputedStyle(name).fontWeight,
      status: status?.textContent,
      statusVariant: status?.dataset.variant,
      statusDot: status?.querySelector('[data-part="dot"]') !== null,
      dl: s.querySelector('[data-part="facts"]').tagName,
      dt: dt.tagName,
      dtColour: getComputedStyle(dt).color,
      dtSize: getComputedStyle(dt).fontSize,
      dtWeight: getComputedStyle(dt).fontWeight,
      ddColour: getComputedStyle(dd).color,
      ddSize: getComputedStyle(dd).fontSize,
      ddWeight: getComputedStyle(dd).fontWeight,
      tnum: getComputedStyle(text).fontVariantNumeric,
      gap: Math.round(dd.getBoundingClientRect().top - dt.getBoundingClientRect().bottom),
    };
  });
  check(r.tag === "SECTION" && r.labelledBy === "Julie Ineza", `${colorScheme}: a region named by the person's name (${r.labelledBy})`);
  check(r.bg === gradient && r.bg.startsWith("linear-gradient") && r.border === "0px" && r.radius === "16px" && r.pad === "24px" && r.shadow.endsWith(underline), `${colorScheme}: bg-gradient-brand, no edge, radius-xl, padding 24, the hard indigo underline (shadow-brand-underline) as the promo card has (${r.bg.slice(0, 40)} ${r.border} ${r.radius} ${r.pad} ${r.shadow})`);
  check(r.avatar === 64 && r.nameTag === "H2" && r.nameSize === "24px" && r.nameWeight === "700", `${colorScheme}: xl avatar, the name an h2 in feature-bold (${r.avatar} ${r.nameTag} ${r.nameSize} ${r.nameWeight})`);
  check(r.status === "Medical cover active" && r.statusVariant === "success" && r.statusDot, `${colorScheme}: the status in words, a success Badge with its dot`);
  check(r.dl === "DL" && r.dt === "DT", `${colorScheme}: the facts are a <dl> of <dt> and <dd>`);
  check(r.dtColour === onBrand && r.dtSize === "14px" && r.dtWeight === "500", `${colorScheme}: label caption-medium text-on-primary (${r.dtColour})`);
  check(r.ddColour === onBrand && r.ddSize === "16px" && r.ddWeight === "700" && r.tnum.includes("tabular-nums"), `${colorScheme}: value content-bold text-on-primary, tabular figures (${r.ddWeight} ${r.tnum})`);
  check(r.gap === 4, `${colorScheme}: label 4 over value (${r.gap})`);
  const q = await page.evaluate(() => {
    const s = document.querySelector('[data-rssb="member-summary"]');
    const btn = s.querySelector('[data-part="reveal"]');
    const text = btn.parentElement.querySelector('[data-part="text"]');
    const badge = s.querySelector('[data-part="status"]');
    // The visible gap: from the value's last letter to the Show label's first (not the button's box).
    const range = document.createRange();
    range.selectNodeContents(btn);
    const label = range.getBoundingClientRect();
    // A Copy-only fact (the RSSB number): from the value to the copy icon.
    const copyOnly = [...s.querySelectorAll('[data-part="fact"]')].find((f) => f.querySelector('[data-part="copy"]') && !f.querySelector('[data-part="reveal"]'));
    const icon = copyOnly?.querySelector('[data-part="copy"] svg')?.getBoundingClientRect();
    const iconGap = icon ? Math.round(icon.left - copyOnly.querySelector('[data-part="text"]').getBoundingClientRect().right) : null;
    const b = btn.getBoundingClientRect();
    return { bg: getComputedStyle(btn).backgroundColor, colour: getComputedStyle(btn).color, gap: Math.round(label.left - text.getBoundingClientRect().right), iconGap, target: [Math.round(b.width), Math.round(b.height)], solid: badge?.dataset.appearance ?? badge?.getAttribute("data-appearance") };
  });
  check(q.bg === "rgba(0, 0, 0, 0)" && q.colour === onBrand && q.gap === 8 && q.iconGap === 8, `${colorScheme}: Show and Copy are quiet on the gradient (no fill at rest, white label); the visible gap from the value to the Show label and to the Copy icon is 8 (${JSON.stringify(q)})`);
  check(q.target[0] >= 24 && q.target[1] >= 24, `${colorScheme}: Show keeps a 24 target at least (${q.target.join(" x ")})`);
  const tones = await page.evaluate(() => ["warning", "neutral", "no-status"].map((c) => document.querySelector(`[data-case="${c}"] [data-part="status"]`)?.dataset.variant ?? null));
  check(tones[0] === "warning" && tones[1] === "neutral" && tones[2] === null, `${colorScheme}: warning and neutral tones, and no Badge without a status (${tones.join(", ")})`);
  await ctx.close();
}

section("LAYOUT");
for (const [width, cols] of [[1440, 4], [800, 2], [390, 2]]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const r = await page.evaluate(() => {
    const facts = [...document.querySelectorAll('[data-case="default"] [data-part="fact"]')].map((f) => f.getBoundingClientRect());
    const tops = [...new Set(facts.map((f) => Math.round(f.top)))];
    return { perRow: facts.filter((f) => Math.round(f.top) === tops[0]).length, rows: tops.length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, pad: getComputedStyle(document.querySelector('[data-case="default"] [data-rssb="member-summary"]')).paddingTop };
  });
  check(r.perRow === cols && r.rows === 4 / cols && r.over <= 0, `${width}: ${cols} facts a row (${r.perRow} x ${r.rows}), no sideways scroll`);
  if (width === 390) check(r.pad === "16px", `390: padding 16 on a phone (${r.pad})`);
  await ctx.close();
}

section("MASK, SHOW AND COPY");
{
  const { ctx, page } = await open(browser, FIX);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(page.url()).origin });
  const id = '[data-case="default"] [data-part="fact"]:nth-child(2)';
  const read = () =>
    page.evaluate((id) => {
      const f = document.querySelector(id);
      const t = f.querySelector('[data-part="text"]');
      const reveal = f.querySelector('[data-part="reveal"]');
      return { masked: f.hasAttribute("data-masked"), seen: [...t.childNodes].map((n) => (n.nodeType === 1 && n.getAttribute("aria-hidden") === "true" ? n.textContent : "")).join(""), read: t.querySelector(".sr-only")?.textContent ?? t.textContent, reveal: reveal?.getAttribute("aria-label"), word: reveal?.textContent };
    }, id);
  const m = await read();
  check(m.masked && m.seen === "•••• 0022" && m.read === "Hidden, ends in 0022", `a sensitive value is masked to its last four ("${m.seen}"), read as "${m.read}"`);
  check(m.reveal === "Show National ID" && m.word === "Show", `Show is named with the label ("${m.reveal}")`);
  const plain = await page.evaluate(() => document.querySelector('[data-case="default"] [data-part="fact"]:nth-child(1) [data-part="reveal"]') === null);
  check(plain, "a fact that is not sensitive has no Show");
  await page.locator(`${id} [data-part="reveal"]`).click();
  const s = await read();
  check(!s.masked && s.read === "1 1985 8 0023450 0 22" && s.reveal === "Hide National ID" && s.word === "Hide", `Show shows the whole value; the button becomes "${s.reveal}"`);
  await page.keyboard.press("Enter");
  const h = await read();
  check(h.masked && h.reveal === "Show National ID", "Hide (Enter on the focused button) masks it again");

  // Copy while masked: the whole value, a tick and the announcement for 2 seconds.
  const copy = page.locator(`${id} [data-part="copy"]`);
  check((await copy.getAttribute("aria-label")) === "Copy National ID" && (await copy.boundingBox()).height === 36, "Copy is a ghost sm icon Button named \"Copy National ID\"");
  await copy.click();
  await page.waitForTimeout(150);
  const c = await page.evaluate(async (id) => {
    const f = document.querySelector(id);
    return { clip: await navigator.clipboard.readText(), icon: f.querySelector('[data-part="copy"] svg')?.dataset.icon, said: f.querySelector('[role="status"]')?.textContent, name: f.querySelector('[data-part="copy"]').getAttribute("aria-label"), masked: f.hasAttribute("data-masked") };
  }, id);
  check(c.clip === "1198580023450022" && c.masked, `Copy copies the whole value (copyValue) while it stays masked ("${c.clip}")`);
  check(c.icon === "tick-circle" && c.said === "National ID copied" && c.name === "National ID copied", `a tick and "${c.said}" announced`);
  await page.waitForTimeout(2200);
  check((await page.evaluate((id) => document.querySelector(`${id} [data-part="copy"] svg`)?.dataset.icon, id)) === "copy", "after 2 seconds the copy icon is back");
  const dob = await page.evaluate(() => document.querySelector('[data-case="default"] [data-part="fact"]:nth-child(4) [data-part="actions"]') === null);
  check(dob, "the date of birth (not copyable, not sensitive) has no buttons");
  const many = await page.evaluate(() => document.querySelectorAll('[data-case="too-many"] [data-part="fact"]').length);
  check(many === 4, `four facts at most (${many} drawn of 5)`);
  const h3 = await page.evaluate(() => document.querySelector('[data-case="no-status"] [data-part="name"]').tagName);
  check(h3 === "H3", "nameAs h3");
  await ctx.close();
}

section("REAL PAGE: MEMBER HOME");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, "/screens/dashboard/member-phone", { width: 390, colorScheme });
  const r = await page.evaluate(() => {
    const s = document.querySelector('[data-rssb="member-summary"]');
    const main = document.querySelector("main");
    const first = [...main.querySelectorAll('[data-rssb]')].find((el) => el.getBoundingClientRect().height > 1 && el.dataset.rssb !== "page-header");
    // The page's one gradient surface: no other element paints a gradient (a primary Button's fill is not a surface).
    const tinted = [...main.querySelectorAll("*")].filter((el) => getComputedStyle(el).backgroundImage.includes("gradient") && el.dataset.rssb !== "button" && el !== s && !s.contains(el) && el.getBoundingClientRect().width > 100);
    const rows = [...new Set([...s.querySelectorAll('[data-part="fact"]')].map((f) => Math.round(f.getBoundingClientRect().top)))].length;
    // A value never breaks inside itself; its Show and Copy buttons stay beside it while there is room, then go under it.
    const wrapped = [...s.querySelectorAll('[data-part="text"]')].some((d) => d.getBoundingClientRect().height > 24);
    return { first: first === s, tinted: tinted.length, rows, wrapped, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  check(r.first, `${colorScheme}: the summary is the first thing on the member's home`);
  check(r.tinted === 0, `${colorScheme}: it is the page's one gradient surface (${r.tinted} other)`);
  check(r.rows === 2 && !r.wrapped && r.over <= 0, `${colorScheme}: the four facts stack two by two, each value on one line (${r.rows} rows)`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/member-summary");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/member-summary");
await axe(browser, FIX);

await browser.close();
done("Member summary");
