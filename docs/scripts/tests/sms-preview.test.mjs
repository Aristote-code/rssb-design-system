// SmsPreview checks in a real browser (npm run test:components, or node scripts/tests/sms-preview.test.mjs [baseUrl]).
// Both looks side by side from 640 and stacked below; each look alone; the drawings aria-hidden and the
// message read as text; the count line a status: 160 / 153 for the basic set, 70 / 67 with a character
// outside it (named), extension characters counting twice, a masked message counted as sent (countAs), the compact look without the phone (frame none), the warning past maxParts; the short code
// drawn in the platform's link colour; the platform tokens light and dark; no sideways scroll at 390;
// the Text message page: five messages, Kinyarwanda and French, the editable count; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/sms-preview/fixtures";

section("SOURCE");
await registryUsesPreset("sms-preview");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const probe = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const d = document.createElement("div");
      d.style.cssText = `transition:none;${p === "color" ? "color" : "background-color"}:var(--rssb-${t})`;
      document.body.append(d);
      const v = getComputedStyle(d)[p === "color" ? "color" : "backgroundColor"];
      d.remove();
      return v;
    },
    [token, prop],
  );

section("LOOKS AND COUNTS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const r = await page.evaluate(() => {
    const q = (c) => document.querySelector(`[data-case="${c}"] [data-rssb="sms-preview"]`);
    const both = q("both");
    const phones = [...both.querySelectorAll('[data-part="phone"]')].map((p) => p.getBoundingClientRect());
    const bubble = (c, i = 0) => both.querySelectorAll('[data-part="bubble"]')[i];
    const link = both.querySelector('[data-part="link"]');
    return {
      phones: phones.length,
      sideBySide: phones.length === 2 && Math.abs(phones[0].top - phones[1].top) < 2 && phones[1].left > phones[0].right,
      platforms: [...both.querySelectorAll('[data-part="platform"]')].map((p) => p.textContent),
      hidden: both.querySelector('[data-part="phones"]').getAttribute("aria-hidden"),
      read: both.querySelector(".sr-only")?.textContent,
      status: both.querySelector("figcaption [role]")?.getAttribute("role"),
      androidBubble: getComputedStyle(bubble("both", 0)).backgroundColor,
      iosBubble: getComputedStyle(bubble("both", 1)).backgroundColor,
      tail: (() => {
        const b = bubble("both", 1), bs = getComputedStyle(b), before = getComputedStyle(b, "::before"), after = getComputedStyle(b, "::after");
        return { radius: parseFloat(bs.borderEndStartRadius), beforeW: parseFloat(before.width), beforeStart: parseFloat(before.insetInlineStart), beforeBg: before.backgroundColor, afterRadius: after.borderEndEndRadius, afterBg: after.backgroundColor, screen: getComputedStyle(b.closest('[data-part="phone"]')).backgroundColor };
      })(),
      link: link ? { text: link.textContent, colour: getComputedStyle(link).color, underline: getComputedStyle(link).textDecorationLine } : null,
      counts: Object.fromEntries(["both", "ucs2", "split", "extended", "over", "masked"].map((c) => [c, q(c).querySelector('[data-part="count"]')?.textContent])),
      compact: (() => {
        const c = q("compact"), ci = q("compact-ios");
        const thread = c.querySelector('[data-part="thread"]');
        return {
          frame: c.getAttribute("data-frame"),
          phones: c.querySelectorAll('[data-part="phone"], [data-part="status-line"], [data-part="header"], [data-part="field"]').length,
          labels: c.querySelectorAll('[data-part="platform"]').length,
          bubbles: c.querySelectorAll('[data-part="bubble"]').length + ci.querySelectorAll('[data-part="bubble"]').length,
          height: c.getBoundingClientRect().height,
          threadBg: thread ? getComputedStyle(thread).backgroundColor : null,
          count: c.querySelector('[data-part="count"]')?.textContent,
          countAtStart: Math.abs(c.querySelector('[data-part="count"]').getBoundingClientRect().left - thread.getBoundingClientRect().left) < 2,
        };
      })(),
      maskedOutside: q("masked").querySelector('[data-part="outside"]')?.textContent ?? null,
      maskedBubble: q("masked").querySelector('[data-part="bubble"]')?.textContent,
      outside: q("ucs2").querySelector('[data-part="outside"]')?.textContent,
      over: q("over").querySelector('[data-part="over"]')?.textContent,
      overColour: q("over").querySelector('[data-part="over"]') ? getComputedStyle(q("over").querySelector('[data-part="over"]')).color : null,
      single: { android: q("android").querySelectorAll('[data-part="phone"]').length, ios: q("ios").querySelectorAll('[data-part="phone"]').length },
    };
  });
  const tokens = {
    android: await probe(page, "bg-sms-android-bubble", "bg"),
    ios: await probe(page, "bg-sms-ios-bubble", "bg"),
    androidLink: await probe(page, "text-sms-android-link"),
    warning: await probe(page, "text-warning"),
  };
  // The iOS tail is one curve: its bubble-coloured square covers the bubble's whole lower start corner (so no notch is left
  // between the corner's curve and the tail), and the screen-coloured cut beside it is rounded 16.
  check(r.tail.beforeW + r.tail.beforeStart >= r.tail.radius && r.tail.beforeBg === r.iosBubble && r.tail.afterRadius === "16px" && r.tail.afterBg === r.tail.screen, `${colorScheme}: the iOS tail fills the bubble's corner and is cut by one 16 curve in the screen colour (${JSON.stringify(r.tail)})`);
  check(r.phones === 2 && r.sideBySide && r.platforms.join() === "Android,iPhone", `${colorScheme}: Android and iPhone side by side at 1440 (${r.platforms})`);
  check(r.single.android === 1 && r.single.ios === 1, `${colorScheme}: platform="android" and "ios" draw one phone each`);
  check(r.hidden === "true" && r.read?.startsWith("Text message from RSSB: RSSB: Aline") && r.status === "status", `${colorScheme}: the drawings are decoration; the message is read as text; the count is a status line`);
  check(r.androidBubble === tokens.android && r.iosBubble === tokens.ios, `${colorScheme}: the bubbles take the platform tokens (${r.androidBubble}, ${r.iosBubble})`);
  check(r.link?.text === "4044" && r.link.colour === tokens.androidLink && r.link.underline === "underline", `${colorScheme}: the short code is drawn as the platform draws a tappable number (${JSON.stringify(r.link)})`);
  check(/^\d+ characters · 1 message \(160 per message\)$/.test(r.counts.both ?? ""), `${colorScheme}: the basic set: 160 per message (${r.counts.both})`);
  check(r.counts.split === "166 characters · 2 messages (153 each when split)", `${colorScheme}: split into 153 each (${r.counts.split})`);
  check(r.compact.frame === "none" && r.compact.phones === 0 && r.compact.labels === 0 && r.compact.bubbles === 2, `${colorScheme}: frame="none" draws the bubbles alone, no phone parts, no platform label (${JSON.stringify(r.compact)})`);
  check(r.compact.height < 260 && r.compact.countAtStart && /1 message/.test(r.compact.count ?? ""), `${colorScheme}: the compact look is short and keeps the count at the start edge (${Math.round(r.compact.height)} px; ${r.compact.count})`);
  check(r.counts.masked === "34 characters · 1 message (160 per message)" && r.maskedOutside === null && /••••••/.test(r.maskedBubble ?? ""), `${colorScheme}: a masked code is drawn masked and counted as sent (${r.counts.masked}; ${r.maskedOutside})`);
  check(r.counts.extended === "21 characters · 1 message (160 per message)", `${colorScheme}: [ ] ~ € count twice (${r.counts.extended})`);
  check(/1 message \(70 per message\)/.test(r.counts.ucs2 ?? "") && /curly quote/.test(r.outside ?? ""), `${colorScheme}: a curly quote makes it 70 per message and is named (${r.counts.ucs2}; ${r.outside})`);
  check(/more than the 1/.test(r.over ?? "") && r.overColour === tokens.warning, `${colorScheme}: past maxParts the line warns in text-warning (${r.over})`);
  await ctx.close();
}

section("390 WIDE");
for (const url of [FIX, "/components/text-message", "/components/sms-preview"]) {
  const { ctx, page } = await open(browser, url, { width: 390, height: 844 });
  const r = await page.evaluate(() => {
    const phones = [...document.querySelectorAll('[data-rssb="sms-preview"]')[0].querySelectorAll('[data-part="phone"]')].map((p) => p.getBoundingClientRect());
    return { sideways: document.documentElement.scrollWidth > window.innerWidth, stacked: phones.length < 2 || phones[1].top >= phones[0].bottom };
  });
  check(!r.sideways && r.stacked, `${url}: at 390 the phones stack and nothing scrolls sideways`);
  await ctx.close();
}

section("TEXT MESSAGE PAGE");
{
  const { ctx, page } = await open(browser, "/components/text-message");
  const r = await page.evaluate(() => ({
    previews: document.querySelectorAll('[data-rssb="sms-preview"]').length,
    rw: !!document.querySelector('[lang="rw"]'),
    fr: !!document.querySelector('[lang="fr"]'),
  }));
  check(r.previews >= 8 && r.rw && r.fr, `the page shows the messages (${r.previews} previews), with Kinyarwanda and French marked by lang`);
  const box = page.locator("textarea").first();
  await box.fill("RSSB: test");
  await page.waitForTimeout(200);
  const count = await page.evaluate(() => {
    const fig = [...document.querySelectorAll('[data-rssb="sms-preview"] [data-part="count"]')].find((c) => c.textContent.startsWith("10 characters"));
    return fig?.textContent;
  });
  check(count === "10 characters · 1 message (160 per message)", `typing updates the count (${count})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/sms-preview");
await noConsoleErrors(browser, "/components/text-message");
section("AXE");
await axe(browser, "/components/sms-preview");
await axe(browser, "/components/text-message");

await browser.close();
done("Text message preview");
