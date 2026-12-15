// Avatar checks, run by npm run test:components (scaffolded by npm run new:component).
// Sizes, shapes, initials, icons, colours and accessible names on the fixtures page; console and axe on
// the docs page. DECISIONS-display D-AV1 (six sizes), D-AV2 (kind), D-AV3 (fallback), D-AV4 (no dot).
// The letter: white (text-on-avatar) on its person's gradient (one of eight gradient-avatar-*, the same
// for the same name), drawn in the monogram face actually loaded (UnifrakturMaguntia, or Cloister Black
// where installed); the icon on the lavender fill (bg-avatar, text-avatar).
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("avatar");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIXTURES = "/components/avatar/fixtures";

const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const probe = document.createElement("span");
    probe.style.color = `var(--rssb-${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);
const tokenBg = (page, token) =>
  page.evaluate((t) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = `var(--rssb-${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
  }, token);

const tokenImage = (page, token) =>
  page.evaluate((t) => {
    const probe = document.createElement("span");
    probe.style.backgroundImage = `var(--rssb-${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundImage;
    probe.remove();
    return c;
  }, token);
const TINTS = ["blue", "coral", "pink", "teal", "violet", "amber", "rose", "green"];

const SIZES = { "2xs": 16, xs: 24, sm: 32, md: 40, lg: 48, xl: 64 };
const LETTERS = { "2xs": 0, xs: 1, sm: 1, md: 1, lg: 1, xl: 1 };
// One letter, half the box, in the monogram family (Cloister Black, else UnifrakturMaguntia), weight 400.
const STYLE = { xs: [12, "400"], sm: [16, "400"], md: [20, "400"], lg: [24, "400"], xl: [32, "400"] };
const ICON = { "2xs": 16, xs: 16, sm: 16, md: 20, lg: 24, xl: 24 };

for (const scheme of ["light", "dark"]) {
  section(`FIXTURES (${scheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme: scheme });
  const fill = await tokenBg(page, "bg-avatar");
  const fg = await tokenColour(page, "text-avatar");
  const cells = await page.evaluate(() =>
    [...document.querySelectorAll("[data-case]")].filter((c) => c.querySelector('[data-rssb="avatar"]') && /^(person|organisation)-/.test(c.dataset.case)).map((c) => {
      const a = c.querySelector('[data-rssb="avatar"]');
      const r = a.getBoundingClientRect();
      const s = getComputedStyle(a);
      const ini = a.querySelector('[data-part="initials"]');
      const icon = a.querySelector("svg[data-icon]");
      const is = ini && getComputedStyle(ini);
      return {
        id: c.dataset.case,
        w: r.width,
        h: r.height,
        radius: parseFloat(s.borderTopLeftRadius),
        bg: s.backgroundColor,
        image: s.backgroundImage,
        tint: a.dataset.tint ?? null,
        color: s.color,
        text: ini?.textContent ?? "",
        style: is ? [parseFloat(is.fontSize), is.fontWeight] : null,
        icon: icon ? { name: icon.dataset.icon, w: icon.getBoundingClientRect().width, variant: icon.getAttribute("data-variant"), faded: icon.querySelectorAll("[opacity]").length } : null,
        parts: [...a.children].map((ch) => ch.dataset.part).join(),
      };
    }),
  );
  check(cells.length === 24, `24 cells: 6 sizes x 2 kinds x 2 contents (${cells.length})`);
  for (const [size, px] of Object.entries(SIZES)) {
    const row = cells.filter((c) => c.id.endsWith(`-${size}`));
    check(row.every((c) => c.w === px && c.h === px), `${size}: every avatar is ${px} x ${px} (${row.map((c) => `${c.w}x${c.h}`).join(" ")})`);
    const person = row.filter((c) => c.id.startsWith("person"));
    const org = row.filter((c) => c.id.startsWith("organisation"));
    check(person.every((c) => c.radius >= px / 2), `${size}: a person is round (radius-full)`);
    const orgRadius = px <= 24 ? 4 : 8;
    check(org.every((c) => c.radius === orgRadius), `${size}: an organisation is a rounded square, radius ${orgRadius} (${org.map((c) => c.radius).join(", ")})`);
    const withName = row.filter((c) => c.id.includes("-initials-"));
    const letters = LETTERS[size];
    if (letters) {
      check(withName.every((c) => [...c.text].length === letters), `${size}: ${letters} initial(s) (${withName.map((c) => c.text).join(", ")})`);
      check(withName.every((c) => c.style?.join() === STYLE[size].join()), `${size}: initials ${STYLE[size].join("/")} (${withName.map((c) => c.style?.join("/")).join(", ")})`);
    } else {
      check(withName.every((c) => c.text === "" && c.icon), `${size}: no letters at 16, the icon instead`);
    }
    const icons = row.filter((c) => c.icon);
    check(icons.every((c) => c.icon.w === ICON[size]), `${size}: fallback icon ${ICON[size]} (${icons.map((c) => c.icon.w).join(", ")})`);
    check(
      icons.every((c) => c.icon.name === (c.id.startsWith("organisation") ? "building" : "user")),
      `${size}: icon user for a person, building for an organisation (${icons.map((c) => c.icon.name).join(", ")})`,
    );
    check(icons.every((c) => c.icon.variant === "bold" && c.icon.faded === 0), `${size}: the fallback icon is bold (solid, one tone, no faded part) (${icons.map((c) => `${c.icon.variant}/${c.icon.faded}`).join(", ")})`);
  }
  const iconCells = cells.filter((c) => c.icon);
  const letterCells = cells.filter((c) => c.text);
  check(iconCells.every((c) => c.bg === fill && c.image === "none" && c.color === fg && c.tint === null), `the icon on the lavender fill: bg-avatar ${fill}, the filled icon text-avatar ${fg}, no gradient`);
  const white = await tokenColour(page, "text-on-avatar");
  const images = Object.fromEntries(await Promise.all(TINTS.map(async (t) => [t, await tokenImage(page, `gradient-avatar-${t}`)])));
  check(
    letterCells.length > 0 && letterCells.every((c) => TINTS.includes(c.tint) && c.image === images[c.tint] && c.color === white),
    `a letter in white (text-on-avatar ${white}) on its person's gradient, gradient-avatar-<tint> (${[...new Set(letterCells.map((c) => c.tint))].join(", ")})`,
  );
  check(new Set(letterCells.filter((c) => c.id.startsWith("person")).map((c) => c.tint)).size === 1, "the same name, the same colour at every size");
  check(cells.every((c) => c.parts === "initials" || c.parts === "icon"), `no status dot or badge inside any avatar: one part, the initials or the icon (${[...new Set(cells.map((c) => c.parts))].join(" | ")})`);

  section(`COLOUR PER PERSON (${scheme})`);
  const tints = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-case^="tint-"] [data-rssb="avatar"]')].map((a) => [a.parentElement.dataset.case, [a.dataset.tint, getComputedStyle(a).backgroundImage]])));
  check(TINTS.every((t, i) => tints[`tint-${i}`]?.[0] === t && tints[`tint-${i}`]?.[1] === images[t]), `eight names, eight colours, each drawn with its token (${TINTS.map((_, i) => tints[`tint-${i}`]?.[0]).join(", ")})`);
  check(tints["tint-again"]?.[0] === tints["tint-2"]?.[0], `the same name, spaced and cased differently, keeps its colour (${tints["tint-again"]?.[0]} = ${tints["tint-2"]?.[0]})`);

  section(`MONOGRAM FACE (${scheme})`);
  {
    await page.evaluate(() => document.fonts.ready);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: '[data-case="person-initials-md"] [data-part="initials"]' });
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    const used = fonts.map((f) => f.familyName).join(", ");
    check(fonts.length > 0 && fonts.every((f) => /UnifrakturMaguntia|Cloister Black/i.test(f.familyName)), `the letter is drawn in the blackletter face, not a serif fallback (${used})`);
    await cdp.detach();
  }

  if (scheme === "light") {
    section("INITIALS RULE");
    const t = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-case]")].map((c) => [c.dataset.case, c.querySelector('[data-part="initials"]')?.textContent ?? null])));
    check(t["one-word"] === "M", `one word gives one letter: Mukamana -> ${t["one-word"]}`);
    check(t["three-words"] === "N", `the first letter of the name: Niyonshuti Kagaba Etienne -> ${t["three-words"]}`);
    check(t.accented === "É", `upper-cased for lang, accent kept: élise Ndayisaba -> ${t.accented}`);
    check(t.bracket === "R", `skips a leading bracket: (RSSB) Kigali branch -> ${t.bracket}`);
    check(t.spaces === "U", `extra spaces ignored -> ${t.spaces}`);
    check(t.blank === null, "a blank name shows the icon");

    section("ACCESSIBILITY");
    const a = await page.evaluate(() => {
      const named = document.querySelector('[data-case="named"] [data-rssb="avatar"]');
      const dec = document.querySelector('[data-case="decorative"] [data-rssb="avatar"]');
      const none = document.querySelector('[data-case="person-icon-md"] [data-rssb="avatar"]');
      return {
        named: [named.getAttribute("role"), named.getAttribute("aria-label"), named.getAttribute("aria-hidden")],
        letters: named.querySelector('[data-part="initials"]').getAttribute("aria-hidden"),
        dec: [dec.getAttribute("role"), dec.getAttribute("aria-hidden")],
        none: none.getAttribute("aria-hidden"),
        tab: [...document.querySelectorAll('[data-rssb="avatar"]')].every((el) => el.tabIndex < 0),
      };
    });
    check(a.named[0] === "img" && a.named[1] === "Uwase Mutoni" && a.named[2] === null, `a named avatar is role="img" aria-label="Uwase Mutoni" (${a.named.join(" ")})`);
    check(a.letters === "true", "the letters are hidden: the name is read, not U M");
    check(a.dec[0] === null && a.dec[1] === "true", `decorative: aria-hidden, no role (${a.dec.join(" ")})`);
    check(a.none === "true", "no name: hidden from screen readers");
    check(a.tab, "not focusable: no tab stop");

    section("IMAGE");
    await page.waitForTimeout(300);
    const img = await page.evaluate(() => {
      const get = (id) => document.querySelector(`[data-case="${id}"] [data-rssb="avatar"]`);
      const loads = get("image-loads").querySelector("img");
      return {
        loads: loads ? [loads.getAttribute("alt"), loads.getBoundingClientRect().width] : null,
        fails: [get("image-fails").querySelector("img"), get("image-fails").querySelector('[data-part="initials"]')?.textContent],
        failsNoName: [get("image-fails-no-name").querySelector("img"), get("image-fails-no-name").querySelector("svg")?.dataset.icon],
      };
    });
    check(img.loads && img.loads[0] === "" && img.loads[1] === 40, `a loaded image fills the avatar, alt="" (the avatar carries the name) (${JSON.stringify(img.loads)})`);
    check(img.fails[0] === null && img.fails[1] === "U", `a failed image falls back to the letter (${img.fails[1]})`);
    check(img.failsNoName[0] === null && img.failsNoName[1] === "building", `a failed image with no name falls back to the icon (${img.failsNoName[1]})`);
  }
  await ctx.close();
}

section("DOCS PAGE");
{
  const { ctx, page } = await open(browser, "/components/avatar", { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no sideways scroll at 390 (${over})`);
  const n = await page.locator('[data-rssb="avatar"]').count();
  check(n > 40, `the docs page renders its examples (${n} avatars)`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/avatar");
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, "/components/avatar");
await axe(browser, FIXTURES, { widths: [1440] });

await browser.close();
done("Avatar");
