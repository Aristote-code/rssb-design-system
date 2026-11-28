// SignaturePad checks, run by npm run test:components (or: npm run test:components -- --only signature-pad).
// Fixtures: /components/signature-pad/fixtures. Covers: drawing with a mouse and a touch-like
// pointer puts ink on the canvas and gives a PNG data URL (also in the hidden input); Undo removes
// the last stroke; Clear empties; the PNG paper is white in light AND dark; Type: the name field,
// the typed name on the pad and in the value; the pad named for screen readers with a pointer to
// Type; error edge and message; disabled; 390; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/signature-pad/fixtures";
section("SOURCE");
await registryUsesPreset("signature-pad");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const inked = (page, c) =>
  page.locator(`[data-case="${c}"] canvas`).evaluate((cv) => {
    const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
    return n;
  });
async function stroke(page, c, from, to) {
  const b = await page.locator(`[data-case="${c}"] [data-part="pad"]`).boundingBox();
  await page.mouse.move(b.x + b.width * from[0], b.y + b.height * from[1]);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * to[0], b.y + b.height * to[1], { steps: 8 });
  await page.mouse.up();
}

for (const scheme of ["light", "dark"]) {
  section(`DRAW (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const pad = page.locator('[data-case="draw"] [data-part="pad"]');
  const name = await pad.getAttribute("aria-label");
  check(/To sign with the keyboard, choose Type/.test(name) && (await pad.getAttribute("role")) === "img", `the pad is named and points keyboard users to Type (${name})`);
  check((await inked(page, "draw")) === 0 && (await page.locator('[data-case="draw"] [data-part="placeholder"]').count()) === 1, "empty pad: no ink, the placeholder shows");
  await stroke(page, "draw", [0.1, 0.5], [0.5, 0.4]);
  const one = await inked(page, "draw");
  check(one > 50, `a mouse stroke draws ink (${one} pixels)`);
  const res = page.locator('[data-case="draw"] [data-part="result"]');
  check((await res.textContent()) === "data:image/png;base64," && (await res.getAttribute("data-mode")) === "draw", "onSignatureChange gives a PNG data URL, mode draw");
  const hidden = await page.locator('[data-case="draw"] input[type="hidden"][name="signature"]').inputValue();
  check(hidden.startsWith("data:image/png"), "the PNG goes with the form in the hidden input");
  const paper = await page.evaluate(async () => {
    const url = document.querySelector('[data-case="draw"] input[type="hidden"]').value;
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0);
    const d = x.getImageData(2, 2, 1, 1).data;
    return [d[0], d[1], d[2]].join(",");
  });
  check(paper === "255,255,255", `the PNG paper is white in ${scheme} (bg-qr) (${paper})`);
  await stroke(page, "draw", [0.6, 0.6], [0.9, 0.3]);
  const two = await inked(page, "draw");
  await page.locator('[data-case="draw"] button', { hasText: "Undo" }).click();
  const back = await inked(page, "draw");
  check(two > one && Math.abs(back - one) < one * 0.2, `Undo removes the last stroke (${one} -> ${two} -> ${back})`);
  await page.locator('[data-case="draw"] button', { hasText: "Clear" }).click();
  check((await inked(page, "draw")) === 0 && (await res.textContent()) === "empty", "Clear empties the pad and the value");
  const status = await page.locator('[data-case="draw"] [role="status"]').textContent();
  check(status === "Signature cleared", `changes are announced (${status})`);
  await ctx.close();
}

section("TOUCH");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto((process.argv[2] ?? "http://localhost:3310") + FIX, { waitUntil: "networkidle" });
  const b = await page.locator('[data-case="draw"] [data-part="pad"]').boundingBox();
  await page.locator('[data-case="draw"] [data-part="pad"]').evaluate((el, b) => {
    const fire = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: x, clientY: y, buttons: type === "pointerup" ? 0 : 1 }));
    fire("pointerdown", b.x + 20, b.y + 30);
    for (let i = 1; i <= 10; i++) fire("pointermove", b.x + 20 + i * 15, b.y + 30 + i * 3);
    fire("pointerup", b.x + 170, b.y + 60);
  }, b);
  const ink = await inked(page, "draw");
  const touch = await page.locator('[data-case="draw"] [data-part="pad"]').evaluate((el) => getComputedStyle(el).touchAction);
  check(ink > 50 && touch === "none", `a touch pointer draws (${ink} pixels) and the pad does not scroll the page under the finger (touch-action ${touch})`);
  await ctx.close();
}

section("TYPE");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="draw"] [role="radio"], [data-case="draw"] input[type="radio"]').nth(1).check({ force: true });
  const field = page.locator('[data-case="draw"] input[autocomplete="name"]');
  await field.fill("Uwase Aline");
  const typed = await page.locator('[data-case="draw"] [data-part="typed"]').textContent();
  const res = page.locator('[data-case="draw"] [data-part="result"]');
  check(typed === "Uwase Aline" && (await res.getAttribute("data-mode")) === "type" && (await res.getAttribute("data-name")) === "Uwase Aline", "Type: the name shows on the pad and the value carries mode type and the name");
  const label = await field.evaluate((el) => [...el.labels].map((l) => l.textContent).join(" | "));
  check(/Your full name/.test(label), `the name field is labelled (${label})`);
  check((await page.locator('[data-case="type"] input[autocomplete="name"]').count()) === 1, "defaultMode type starts with the name field");
  await ctx.close();
}

section("STATES");
{
  const { ctx, page } = await open(browser, FIX);
  const e = await page.locator('[data-case="error"]').evaluate((el) => {
    const pad = el.querySelector('[data-part="pad"]');
    const p = document.createElement("div");
    p.style.color = "var(--rssb-border-error)";
    document.body.append(p);
    const want = getComputedStyle(p).color;
    p.remove();
    return { edge: getComputedStyle(pad).borderTopColor === want, msg: !!el.querySelector('[data-rssb="field-error"]'), desc: pad.getAttribute("aria-describedby") === el.querySelector('[data-rssb="field-error"]').id };
  });
  check(e.edge && e.msg && e.desc, "error: border-error on the pad, the message under it, linked with aria-describedby");
  const d = await page.locator('[data-case="disabled"] button').evaluateAll((els) => els.every((b) => b.disabled || b.getAttribute("aria-disabled") === "true"));
  check(d, "disabled: Undo and Clear unavailable");
  const radius = await page.locator('[data-case="draw"] [data-part="pad"]').evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  check(radius === "12px", `pad radius-lg (${radius})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, Kinyarwanda included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/signature-pad");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/signature-pad");
await axe(browser, FIX);

await browser.close();
done("Signature pad");
