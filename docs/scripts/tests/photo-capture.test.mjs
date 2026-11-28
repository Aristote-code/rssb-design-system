// PhotoCapture checks, run by npm run test:components (or: npm run test:components -- --only photo-capture).
// Fixtures: /components/photo-capture/fixtures. Covers: the FileUpload zone with the camera tile,
// Choose photo and Take photo; choosing a file shows the preview, name, size, Retake and Remove;
// a non-image and a too-large file are refused with a message; on a desktop with a (fake) camera,
// Take photo opens the viewfinder Modal with the guide, the shot crops to the id-card guide, Use
// photo adds it as a JPEG named fileName; a refused camera falls back to Choose a photo; a phone
// (coarse pointer) uses the capture input instead; error and disabled; 390; console and axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/photo-capture/fixtures";
section("SOURCE");
await registryUsesPreset("photo-capture");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
// A 1x1 PNG.
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

section("EMPTY AND CHOOSE");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="id-card"]');
  const z = await c.evaluate((el) => ({ zone: !!el.querySelector('[data-rssb="file-upload"] [data-part="zone"]'), title: el.querySelector('[data-part="title"]').textContent, buttons: [...el.querySelectorAll('[data-part="actions"] button')].map((b) => b.textContent.trim()), accept: el.querySelector('[data-rssb="file-upload"] input[type="file"]').accept }));
  check(z.zone && z.title === "Take a photo or choose one from your device" && z.accept === "image/*", "the FileUpload zone, with the photo title and accept image/*");
  check(z.buttons.join("|") === "Choose photo|Take photo", `Choose photo and Take photo side by side (${z.buttons.join("|")})`);
  await c.locator('[data-rssb="file-upload"] input[type="file"]').setInputFiles({ name: "notes.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF") });
  check(/notes\.pdf is not a photo/.test(await c.textContent()), "a PDF is refused: is not a photo");
  await c.locator('[data-rssb="file-upload"] input[type="file"]').setInputFiles({ name: "big.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(1024 * 1024 + 10) });
  check(/big\.jpg is larger than 1 MB/.test(await c.textContent()), "a file over maxSize is refused with the FileUpload words");
  await c.locator('[data-rssb="file-upload"] input[type="file"]').setInputFiles({ name: "id.png", mimeType: "image/png", buffer: png });
  await c.locator('[data-part="preview"] img').waitFor();
  const p = await c.evaluate((el) => ({ state: el.querySelector('[data-rssb="photo-capture"]').dataset.state, name: el.querySelector('[data-part="name"]').textContent, alt: el.querySelector('[data-part="preview"] img').alt, ratio: (() => { const r = el.querySelector('[data-part="preview"]').getBoundingClientRect(); return Math.round((r.width / r.height) * 100) / 100; })(), remove: el.querySelector('button[aria-label="Remove id.png"]') !== null, status: el.querySelector('[role="status"]').textContent }));
  check(p.state === "photo" && p.name === "id.png" && p.alt === "The photo you added" && p.remove, `the preview, the name and Remove (${JSON.stringify(p)})`);
  check(Math.abs(p.ratio - 1.59) < 0.03, `the preview keeps the id-card shape 85.6:54 (${p.ratio})`);
  check(p.status === "Photo added", "adding is announced");
  await c.locator('button[aria-label="Remove id.png"]').click();
  check((await c.locator('[data-part="result"]').textContent()) === "empty" && (await c.locator('[data-part="zone"]').count()) === 1, "Remove empties it and the zone comes back");
  await ctx.close();
}

section("CAMERA (desktop, fake device)");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["camera"] });
  const page = await ctx.newPage();
  await page.goto(base + FIX, { waitUntil: "networkidle" });
  const c = page.locator('[data-case="id-card"]');
  await c.locator('[data-part="take"]').click();
  const dialog = page.locator('[role="dialog"]');
  await dialog.locator('[data-part="guide"]').waitFor({ timeout: 15000 });
  const d = await dialog.evaluate((el) => ({ title: el.querySelector("h2").textContent, video: el.querySelector("video").getAttribute("aria-label"), playing: el.querySelector("video").srcObject !== null }));
  check(d.title === "Take a photo" && d.video === "Camera picture" && d.playing, `the viewfinder Modal with the live picture (${JSON.stringify(d)})`);
  await page.waitForTimeout(500);
  await dialog.locator("button", { hasText: "Take photo" }).click();
  await dialog.locator("button", { hasText: "Use photo" }).waitFor();
  const shot = await dialog.locator("img").evaluate(async (img) => {
    await img.decode();
    return Math.round((img.naturalWidth / img.naturalHeight) * 100) / 100;
  });
  check(Math.abs(shot - 1.59) < 0.05, `the shot is cropped to the id-card guide (${shot})`);
  await dialog.locator("button", { hasText: "Use photo" }).click();
  await c.locator('[data-part="preview"] img').waitFor();
  check((await c.locator('[data-part="result"]').textContent()) === "national-id.jpg image/jpeg", "Use photo adds a JPEG named fileName");
  const tracks = await page.evaluate(() => document.querySelectorAll("video").length);
  check(tracks === 0, "closing the viewfinder removes the video (the camera stops)");
  await ctx.close();
}

section("CAMERA REFUSED");
{
  const b2 = await chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  const ctx = await b2.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + FIX, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError"));
  });
  await page.locator('[data-case="id-card"] [data-part="take"]').click();
  const alert = page.locator('[role="dialog"] [role="alert"]');
  await alert.waitFor();
  const text = await alert.textContent();
  check(/Camera access is off/.test(text) && /Choose a photo/.test(text), `a refused camera says so and offers Choose a photo (${text})`);
  await ctx.close();
  await b2.close();
}

section("PHONE (coarse pointer)");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(base + FIX, { waitUntil: "networkidle" });
  const capture = await page.locator('[data-case="face"] [data-part="capture-input"]').getAttribute("capture");
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator('[data-case="face"] [data-part="take"]').click()]);
  check(capture === "user" && chooser !== null && (await page.locator('[role="dialog"]').count()) === 0, `a phone opens the capture input (capture="${capture}"), not the viewfinder`);
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`STATES (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const e = await page.locator('[data-case="error"]').evaluate((el) => ({ invalid: el.querySelector('[data-part="zone"]').hasAttribute("data-invalid"), msg: el.querySelector('[data-rssb="field-error"]')?.textContent }));
  check(e.invalid && /Add a photo/.test(e.msg), "error: the zone in error with the message under it");
  const dis = await page.locator('[data-case="disabled"] button').evaluateAll((els) => els.every((b) => b.disabled));
  check(dis, "disabled: Choose and Take photo unavailable");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, French included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/photo-capture");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/photo-capture");
await axe(browser, FIX);

await browser.close();
done("Photo capture");
