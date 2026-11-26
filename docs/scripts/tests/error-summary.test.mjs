// Error summary checks, run by npm run test:components (or: npm run test:components -- --only error-summary).
//
// 0. Source: error-summary.tsx styles itself with RSSB preset classes only.
// 1. Anatomy: bg-surface box, 1px border-error edge, radius-lg, padding 24 (16 at 390), status-error
//    icon 24 aria-hidden, heading h2 "There is a problem" in feature-bold, links to #<control id>
//    in text-error, tabIndex -1, no role alert; nothing drawn without errors; plain text without target.
// 2. Heading level and words: headingLevel 2 / 3 / 4, title, errorSummaryTitle from FieldTextProvider.
// 3. Links (pointer and keyboard): a click or Enter focuses the control and brings its label, or the
//    Fieldset's legend and the hint under it, into view; the URL does not change; keyboard focus
//    rings the link.
// 4. Focus on submit: useErrorSummary().focus() moves focus to the summary after a pointer or
//    keyboard submit; the keyboard case shows the focus ring.
// 5. Long translated text at 390: wraps, no overflow. Both themes use the tokens.
// 6. Pages: the Field page's example uses ErrorSummary; no console errors; axe (AXE_PATH).
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/error-summary";
const FIXTURES = "/components/error-summary/fixtures";

section("SOURCE");
await registryUsesPreset("error-summary");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

/* Computed colour of a token, for comparing with an element's computed style. */
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const probe = document.createElement("span");
    probe.style.color = `var(--rssb-${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);

for (const colorScheme of ["light", "dark"]) {
  section(`ANATOMY (${colorScheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme });
  const r = await page.evaluate(() => {
    const box = document.getElementById("fx-default");
    const cs = getComputedStyle(box);
    const heading = box.querySelector("h2, h3, h4");
    const icon = box.querySelector("svg");
    const links = [...box.querySelectorAll("li a")];
    return {
      rssb: box.dataset.rssb,
      tabIndex: box.getAttribute("tabindex"),
      role: box.getAttribute("role") ?? box.querySelector("[role]")?.getAttribute("role") ?? null,
      bg: cs.backgroundColor,
      border: cs.borderTopColor,
      borderWidth: cs.borderTopWidth,
      radius: cs.borderTopLeftRadius,
      padding: cs.paddingTop,
      tag: heading.tagName,
      title: heading.textContent,
      titleSize: getComputedStyle(heading).fontSize,
      titleColour: getComputedStyle(heading).color,
      icon: icon?.dataset.icon,
      iconHidden: icon?.getAttribute("aria-hidden"),
      iconSize: icon?.getBoundingClientRect().width,
      hrefs: links.map((a) => a.getAttribute("href")),
      linkColour: links[0] && getComputedStyle(links[0]).color,
      underline: links[0] && getComputedStyle(links[0]).textDecorationLine,
      list: box.querySelector("ul")?.children.length,
    };
  });
  const [surface, error, primary, textError] = await Promise.all([
    tokenColour(page, "bg-surface"),
    tokenColour(page, "border-error"),
    tokenColour(page, "text-primary"),
    tokenColour(page, "text-error"),
  ]);
  check(r.rssb === "error-summary" && r.tabIndex === "-1", "data-rssb error-summary, tabIndex -1 (focusable from script, never a tab stop)");
  check(r.role === null, "no role alert or other live role (focus announces it)");
  check(r.bg === surface && r.border === error && r.borderWidth === "1px", `bg-surface fill and a 1px border-error edge (${r.bg}, ${r.border} ${r.borderWidth})`);
  check(r.radius === "12px" && r.padding === "24px", `radius-lg (${r.radius}) and padding 24 at 1440 (${r.padding})`);
  check(r.tag === "H2" && r.title === "There is a problem" && r.titleSize === "24px" && r.titleColour === primary, `heading h2 "There is a problem", feature-bold 24, text-primary (${r.tag} "${r.title}" ${r.titleSize})`);
  check(r.icon === "status-error" && r.iconHidden === "true" && r.iconSize === 24, "status-error icon, 24, aria-hidden");
  check(r.hrefs.join() === "#fx-member-id,#fx-dob-year,#fx-district", `one link per error to the control id, in order (${r.hrefs.join(" ")})`);
  check(r.linkColour === textError && r.underline === "underline", "links in text-error, underlined");
  await ctx.close();
}

{
  section("SLOTS AND HEADINGS");
  const { ctx, page } = await open(browser, FIXTURES);
  const r = await page.evaluate(() => {
    const noTarget = document.getElementById("fx-no-target");
    return {
      empty: document.querySelector('[data-case="empty"]').children.length,
      noTargetLinks: noTarget.querySelectorAll("a").length,
      noTargetItems: noTarget.querySelectorAll("li").length,
      description: noTarget.querySelector("p")?.textContent,
      levels: ["fx-level-2", "fx-level-3", "fx-level-4"].map((id) => document.getElementById(id).querySelector("h2, h3, h4").tagName),
      title: document.getElementById("fx-title").querySelector("h2").textContent,
      translated: document.getElementById("fx-translated").querySelector("h2").textContent,
    };
  });
  check(r.empty === 0, "no errors: nothing is drawn");
  check(r.noTargetLinks === 0 && r.noTargetItems === 2, "an error without target is plain text, not a link");
  check(r.description === "No employees were added. Fix these rows in your file and upload it again.", "description: one sentence under the heading");
  check(r.levels.join() === "H2,H3,H4", `headingLevel sets the element (${r.levels.join(", ")})`);
  check(r.title === "Hari ikibazo", "title replaces the heading's words");
  check(r.translated === "Il y a un problème", `errorSummaryTitle from FieldTextProvider ("${r.translated}")`);
  await ctx.close();
}

{
  section("LINKS");
  const { ctx, page } = await open(browser, FIXTURES, { height: 700 });
  const url = page.url();
  const inView = (sel) =>
    page.evaluate((s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight;
    }, sel);

  await page.click('#fx-default a[href="#fx-member-id"]');
  const a = await page.evaluate(() => document.activeElement?.id);
  check(a === "fx-member-id", `pointer: the link focuses its control (${a})`);
  check(await inView('label[for="fx-member-id"]'), "pointer: the control's label is in view, above the box");
  check(page.url() === url, "the URL does not change (no #hash jump)");

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.focus('#fx-default a[href="#fx-dob-year"]');
  const ring = await page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement);
    return `${cs.outlineStyle} ${cs.outlineWidth}`;
  });
  await page.keyboard.press("Enter");
  const b = await page.evaluate(() => document.activeElement?.id);
  check(b === "fx-dob-year", `keyboard: Enter on the link focuses the year inside the Fieldset (${b})`);
  check(await inView("#fx-dob > legend") && (await inView('#fx-dob > [data-rssb="field-hint"]')), "keyboard: the Fieldset's legend and the hint under it are in view, so the whole question shows");

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.keyboard.press("Shift+Tab"); // reset to keyboard modality
  await page.focus('#fx-default a[href="#fx-district"]');
  const keyRing = await page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement);
    return `${cs.outlineStyle} ${cs.outlineWidth}`;
  });
  check(keyRing.startsWith("solid") || ring.startsWith("solid"), `a focused link shows the focus ring (${keyRing})`);
  await page.keyboard.press("Enter");
  check((await page.evaluate(() => document.activeElement?.id)) === "fx-district", "keyboard: the last link focuses its control");

  // Tab order: the summary box is not a stop; the first link is.
  await page.evaluate(() => document.getElementById("fx-default").previousElementSibling?.focus?.());
  const stops = await page.evaluate(() => [...document.querySelectorAll("#fx-default [tabindex], #fx-default a")].map((el) => el.tabIndex));
  check(stops.every((t) => t === 0), "inside the summary only the links are tab stops");
  await ctx.close();
}

{
  section("FOCUS ON SUBMIT");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.click("#fx-focus-submit");
  await page.waitForSelector("#fx-focus-summary");
  await page.waitForTimeout(100);
  const pointer = await page.evaluate(() => document.activeElement?.id);
  check(pointer === "fx-focus-summary", `pointer submit: focus moves to the summary (${pointer})`);
  await ctx.close();

  const k = await open(browser, FIXTURES);
  await k.page.focus("#fx-focus-name");
  await k.page.keyboard.press("Tab");
  await k.page.keyboard.press("Enter");
  await k.page.waitForSelector("#fx-focus-summary");
  await k.page.waitForTimeout(100);
  const key = await k.page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    return { id: el.id, ring: `${cs.outlineStyle} ${cs.outlineWidth}`, inView: el.getBoundingClientRect().top >= 0 };
  });
  check(key.id === "fx-focus-summary" && key.inView, `keyboard submit: focus moves to the summary, in view (${key.id})`);
  check(key.ring.startsWith("solid 2px"), `keyboard submit: the summary shows the focus ring (${key.ring})`);
  await k.ctx.close();
}

{
  section("PHONE WIDTH (390)");
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const r = await page.evaluate(() => {
    const box = document.getElementById("fx-long");
    const heading = box.querySelector("h2");
    return {
      padding: getComputedStyle(box).paddingTop,
      overflow: box.scrollWidth - box.clientWidth,
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      headingLines: Math.round(heading.getBoundingClientRect().height / parseFloat(getComputedStyle(heading).lineHeight)),
      fits: box.getBoundingClientRect().right <= window.innerWidth,
    };
  });
  check(r.padding === "16px", `padding 16 below sm (${r.padding})`);
  check(r.overflow <= 0 && r.fits && r.pageOverflow <= 0, "long French heading and message wrap: no overflow");
  check(r.headingLines > 1, `the heading wraps onto ${r.headingLines} lines, nothing is cut`);
  await ctx.close();
}


{
  section("PAGES");
  const { ctx, page } = await open(browser, PAGE);
  const r = await page.evaluate(() => ({
    summaries: document.querySelectorAll('[data-rssb="error-summary"]').length,
    focused: document.activeElement === document.body,
    title: document.title,
  }));
  check(r.summaries >= 15, `the page draws ${r.summaries} error summaries`);
  check(r.focused && !r.title.startsWith("Error: "), "nothing takes focus or changes the title on load");
  await page.click('[data-example="focus-on-submit"] button[type="submit"]');
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => ({ title: document.title, rssb: document.activeElement?.dataset.rssb }));
  check(after.rssb === "error-summary" && after.title.startsWith("Error: "), `the focus example focuses its summary and prefixes the title ("${after.title}")`);
  await ctx.close();

  const f = await open(browser, "/components/field");
  const n = await f.page.locator('[data-example="error-summary"] [data-rssb="error-summary"]').count();
  check(n === 1, "the Field page's error summary example uses ErrorSummary");
  await f.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIXTURES);

await browser.close();
done("Error summary");
