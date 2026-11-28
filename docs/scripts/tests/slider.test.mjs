// Slider checks, run by npm run test:components (or: npm run test:components -- --only slider).
// Fixtures: /components/slider/fixtures. Covers: role="slider" thumbs named by the label (and
// Minimum / Maximum), valuetext from formatValue; arrows, Page keys, Home / End; a range's thumbs
// cannot cross; pointer press on the track moves the nearer thumb and drags; the number field
// applies on Enter, snapped and clamped; hidden inputs for the form; sizes (40 row, 24 thumb, 8
// track); colours light and dark; error and disabled; 390 without overflow; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/slider/fixtures";
section("SOURCE");
await registryUsesPreset("slider");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const thumb = (page, c, i = 0) => page.locator(`[data-case="${c}"] [role="slider"]`).nth(i);
const attr = (loc) => loc.evaluate((el) => ({ now: Number(el.getAttribute("aria-valuenow")), text: el.getAttribute("aria-valuetext"), min: el.getAttribute("aria-valuemin"), max: el.getAttribute("aria-valuemax"), name: (el.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent?.trim()).join(" ") }));

section("KEYBOARD AND NAMES");
{
  const { ctx, page } = await open(browser, FIX);
  const t = thumb(page, "single");
  let a = await attr(t);
  check(a.now === 5 && a.text === "5%" && a.name === "Rate", `single thumb: valuenow 5, valuetext "5%", named by the label (${JSON.stringify(a)})`);
  await t.focus();
  await page.keyboard.press("ArrowRight");
  a = await attr(t);
  check(a.now === 5.5, `ArrowRight moves one step of 0.5 (${a.now})`);
  await page.keyboard.press("PageUp");
  a = await attr(t);
  check(a.now === 7.5, `PageUp moves a tenth of the scale, 2 (${a.now})`);
  await page.keyboard.press("End");
  check((await attr(t)).now === 20, "End goes to max");
  await page.keyboard.press("Home");
  check((await attr(t)).now === 0, "Home goes to min");
  await page.keyboard.press("ArrowLeft");
  check((await attr(t)).now === 0, "ArrowLeft at min stays at min");
  const hidden = await page.locator('[data-case="single"] input[type="hidden"][name="rate"]').inputValue();
  check(hidden === "0", `the value goes with the form in a hidden input (${hidden})`);
  const inline = await page.locator('[data-case="single"] [data-part="value"]').textContent();
  check(inline === "0%", `the value shows at the end of the label line (${inline})`);

  const r0 = thumb(page, "range", 0);
  const r1 = thumb(page, "range", 1);
  const n = [await attr(r0), await attr(r1)];
  check(n[0].name === "Age Minimum" && n[1].name === "Age Maximum", `range thumbs are named Age Minimum and Age Maximum (${n[0].name} / ${n[1].name})`);
  check(n[0].max === "65" && n[1].min === "18", `each thumb's range ends at the other thumb (${n[0].max}, ${n[1].min})`);
  await r0.focus();
  await page.keyboard.press("End");
  check((await attr(r0)).now === 65, "End on the minimum thumb stops at the maximum thumb (no crossing)");
  await page.keyboard.press("ArrowRight");
  check((await attr(r0)).now === 65, "the minimum thumb cannot pass the maximum");
  const range = await page.locator('[data-case="range"] [data-part="value"]').textContent();
  check(range === "65 years to 65 years", `a range reads "from to" on the label line (${range})`);

  const focus = await t.evaluate((el) => {
    el.focus();
    const s = getComputedStyle(el);
    return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
  });
  await page.keyboard.press("Tab");
  check(focus, "a focused thumb shows the focus ring");
  await ctx.close();
}

section("POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  const track = page.locator('[data-case="single"] [data-part="control"]');
  const box = await track.boundingBox();
  // Thumbs travel 12 (half a thumb) in from each end.
  const x = (b, f) => b.x + 12 + (b.width - 24) * f;
  await page.mouse.click(x(box, 0.5), box.y + box.height / 2);
  check((await attr(thumb(page, "single"))).now === 10, "a press at the middle of the track moves the thumb to 10");
  await page.mouse.move(x(box, 0.5), box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x(box, 0.75), box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  check((await attr(thumb(page, "single"))).now === 15, "dragging to three quarters moves it to 15");
  const rbox = await page.locator('[data-case="range"] [data-part="control"]').boundingBox();
  await page.mouse.click(x(rbox, 0.9), rbox.y + rbox.height / 2);
  const rr = [await attr(thumb(page, "range", 0)), await attr(thumb(page, "range", 1))];
  check(rr[0].now === 18 && rr[1].now === 90, `a press near the top end moves the maximum thumb (${rr[0].now}, ${rr[1].now})`);
  const touch = await track.evaluate((el) => getComputedStyle(el).touchAction);
  check(touch === "none", `touch-action none on the track only (${touch})`);
  await ctx.close();
}

section("NUMBER FIELDS");
{
  const { ctx, page } = await open(browser, FIX);
  const field = page.locator('[data-case="input"] input[data-part="input"]');
  await field.fill("12.3");
  await field.press("Enter");
  check((await attr(thumb(page, "input"))).now === 12.5 && (await field.inputValue()) === "12.5", "a typed value applies on Enter, snapped to the step of 0.5");
  await field.fill("99");
  await field.blur();
  check((await attr(thumb(page, "input"))).now === 20, "a value over max is kept at max when focus leaves");
  const names = await page.locator('[data-case="range-input"] input[data-part="input"]').evaluateAll((els) => els.map((el) => el.getAttribute("aria-labelledby").split(" ").map((id) => document.getElementById(id).textContent.trim()).join(" ")));
  check(names.join("|") === "Age with fields Minimum|Age with fields Maximum", `range fields named Minimum and Maximum after the label (${names.join(" / ")})`);
  const unit = await page.locator('[data-case="range-input"] [data-rssb="field-box"]').first().textContent();
  check(unit.includes("years"), "the unit shows at the end of each field");
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`SIZES AND COLOURS (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const m = await page.locator('[data-case="single"]').evaluate((el) => {
    const r = (q) => el.querySelector(q).getBoundingClientRect();
    const s = (q) => getComputedStyle(el.querySelector(q));
    const v = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const probe = (token) => {
      const d = document.createElement("div");
      d.style.color = `var(--rssb-${token})`;
      document.body.append(d);
      const c = getComputedStyle(d).color;
      d.remove();
      return c;
    };
    return {
      row: r('[data-part="control"]').height,
      thumb: [r('[role="slider"]').width, r('[role="slider"]').height],
      track: r('[data-part="track"]').height,
      thumbBg: s('[role="slider"]').backgroundColor,
      thumbEdge: s('[role="slider"]').borderTopColor,
      range: s('[data-part="range"]').backgroundColor,
      trackBg: s('[data-part="track"]').backgroundColor,
      want: { surface: probe("bg-surface"), primary: probe("border-primary"), fill: probe("bg-primary"), muted: probe("bg-muted") },
      v: v("--rssb-control-md-height"),
    };
  });
  check(m.row === 40 && m.thumb.join() === "24,24" && m.track === 8, `row 40, thumb 24 x 24, track 8 (${m.row}, ${m.thumb.join("x")}, ${m.track})`);
  check(m.thumbBg === m.want.surface && m.thumbEdge === m.want.primary, `thumb bg-surface with border-primary edge (${m.thumbBg}, ${m.thumbEdge})`);
  check(m.range === m.want.fill && m.trackBg === m.want.muted, `range bg-primary on a bg-muted track (${m.range}, ${m.trackBg})`);
  const err = await page.locator('[data-case="error"]').evaluate((el) => ({ msg: !!el.querySelector('[data-rssb="field-error"]'), inv: el.querySelector('[role="slider"]').getAttribute("aria-invalid"), desc: el.querySelector('[role="slider"]').getAttribute("aria-describedby") === el.querySelector('[data-rssb="field-error"]').id }));
  check(err.msg && err.inv === "true" && err.desc, "error: the message under it, aria-invalid and aria-describedby on the thumb");
  const dis = await page.locator('[data-case="disabled"] [role="slider"]').evaluate((el) => ({ tab: el.tabIndex, aria: el.getAttribute("aria-disabled") }));
  check(dis.tab === -1 && dis.aria === "true", "disabled: out of the tab order, aria-disabled");
  const tip = await page.locator('[data-case="tooltip"] [data-part="tooltip"]').textContent();
  check(tip === "10 km", `tooltip shows the value over the thumb (${tip})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, fields and French included (${over})`);
  const labels = await page.locator('[data-case="marks"] [data-part="mark-labels"] span').evaluateAll((els) => {
    const p = els[0].closest('[data-case]').getBoundingClientRect();
    return els.every((e) => {
      const r = e.getBoundingClientRect();
      return r.left >= p.left - 1 && r.right <= p.right + 1;
    });
  });
  check(labels, "mark labels stay inside the slider (first starts at the start, last ends at the end)");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/slider");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/slider");
await axe(browser, FIX);

await browser.close();
done("Slider");
