// Slot picker checks, run by npm run test:components (or: npm run test:components -- --only slot-picker).
// Fixtures: /components/slot-picker/fixtures (March 2031: the 10th full, the 11th with 08:30 and 09:30
// booked, weekends closed). Covers: a fieldset with the Calendar opening on the first bookable month;
// the prompt before a day; full, closed and out-of-window days unavailable (read as such); a click
// on a day shows its times, legend naming the day and hint counting the free ones; booked times
// struck through and disabled; keyboard: arrows move in the grid, Enter chooses, Tab reaches the
// times and arrows choose, skipping booked ones; a new day clears the time; values sent under
// name-date and name-time; side by side from 640, stacked at 390; the error; Kinyarwanda; console; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/slot-picker/fixtures";
section("SOURCE");
await registryUsesPreset("slot-picker");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const day = (page, k, iso) => page.locator(`[data-case="${k}"] button[data-date="${iso}"]`);
const out = (page) => page.locator('[data-case="pick"] [data-part="value"]').textContent();

for (const scheme of ["light", "dark"]) {
  section(`BOOKING (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const fs = await page.locator('[data-case="pick"] [data-component="slot-picker"]').evaluate((el) => ({ tag: el.tagName, legend: el.querySelector("legend").textContent, month: el.querySelector('[data-part="calendar"]')?.textContent.includes("March 2031") }));
  check(fs.tag === "FIELDSET" && fs.legend === "When can you come?" && fs.month, `a fieldset named by the question; the Calendar opens on the first bookable month (${JSON.stringify(fs)})`);
  check((await page.locator('[data-case="pick"] [data-part="prompt"]').textContent()) === "Choose a date to see the times", "the prompt shows before a day is chosen");
  const states = await page.locator('[data-case="pick"] button[data-date]').evaluateAll((bs) => Object.fromEntries(bs.filter((b) => b.dataset.date.startsWith("2031-03")).map((b) => [b.dataset.date.slice(8), b.getAttribute("aria-disabled") === "true" ? (b.getAttribute("aria-label").endsWith("not available") ? "off" : "off?") : "on"])));
  check(states["10"] === "off" && states["08"] === "off" && states["01"] === "off" && states["11"] === "on" && states["31"] === "off", `full (10th), weekend (8th), before min (1st) and after max (31st) are unavailable and read so (${["01", "08", "10", "11", "31"].map((d) => `${d}:${states[d]}`)})`);
  // Pointer: a full day does nothing; an open day shows its times.
  await day(page, "pick", "2031-03-10").click({ force: true });
  check((await out(page)) === "-", "a click on a full day chooses nothing");
  await day(page, "pick", "2031-03-11").click();
  await page.waitForTimeout(100);
  const tg = await page.locator('[data-case="pick"] [data-rssb="time-slot-group"], [data-case="pick"] [data-part="times"] fieldset').first().evaluate((el) => ({
    legend: el.querySelector("legend").textContent,
    hint: el.querySelector('[data-part="hint"]')?.textContent,
    slots: [...el.querySelectorAll('[data-part="slot"]')].map((l) => `${l.textContent}${l.querySelector("input").disabled ? ":booked" : ""}`),
    struck: getComputedStyle(el.querySelector('[data-part="slot"][data-unavailable] span')).textDecorationLine,
  }));
  check(/^Time on Tuesday 11 March/.test(tg.legend) && tg.hint === "2 of 4 times free", `the times' legend names the day, the hint counts the free ones (${tg.legend} / ${tg.hint})`);
  check(tg.slots.join() === "08:30:booked,09:00,09:30:booked,10:00" && tg.struck === "line-through", `booked times stay, struck through and disabled (${tg.slots})`);
  // Keyboard: Tab into the times, arrows choose and skip booked ones.
  await page.locator('[data-case="pick"] [data-part="times"] input:not([disabled])').first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(100);
  check((await out(page)) === "11 10:00", `arrow keys choose the next free time, skipping 09:30 (${await out(page)})`);
  const sent = await page.locator('[data-case="pick"]').evaluate((f) => Object.fromEntries(new FormData(f)));
  check(sent["visit-date"] === "2031-03-11" && sent["visit-time"] === "10:00", `the day and time are sent under name-date and name-time (${JSON.stringify(sent)})`);
  // Keyboard in the grid: focus the chosen day, ArrowRight to the 12th, Enter: a new day clears the time.
  await day(page, "pick", "2031-03-11").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  check((await out(page)) === "12 -", `arrows and Enter choose a day in the grid; a new day clears the time (${await out(page)})`);
  // Layout: side by side from 640.
  const pos = await page.locator('[data-case="chosen"]').evaluate((el) => {
    const c = el.querySelector('[data-part="calendar"]').getBoundingClientRect();
    const t = el.querySelector('[data-part="times"]').getBoundingClientRect();
    return { side: t.left >= c.right, top: Math.round(t.top - c.top) };
  });
  check(pos.side, "the times sit beside the Calendar at 1440");
  const chosen = await page.locator('[data-case="chosen"] input[type="radio"]:checked').evaluate((i) => i.value);
  check(chosen === "09:00", "defaultValue chooses the day and the time");
  const err = await page.locator('[data-case="error"]').textContent();
  check(/Choose a date for the appointment/.test(err), "the group's error under the parts");
  const rw = await page.locator('[data-case="rw"] [data-part="times"] legend').textContent();
  check(/^Isaha: Kuwa gatatu 12 Werurwe/.test(rw), `translated legend, the day in calendarText words (${rw})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const below = await page.locator('[data-case="chosen"]').evaluate((el) => el.querySelector('[data-part="times"]').getBoundingClientRect().top >= el.querySelector('[data-part="calendar"]').getBoundingClientRect().bottom);
  check(below, "below 640 the times sit under the Calendar");
  await ctx.close();
  const p2 = await open(browser, "/components/slot-picker", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/slot-picker");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/slot-picker");
await axe(browser, FIX);

await browser.close();
done("Slot picker");
