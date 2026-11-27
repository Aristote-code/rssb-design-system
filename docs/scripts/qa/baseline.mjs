// Screenshot baselines and diff for every example.
//
//   npm run qa:baseline   shoot every preview frame (component pages) and the whole <main> (fixtures and
//                         foundation pages), at 1440 and 390, light and dark, into
//                         docs/_review/qa/baseline/ (PNGs gitignored) with a manifest baseline.json
//                         (hash, size, date). Approving a change = running this again.
//   npm run qa:diff       shoot the same set into docs/_review/qa/current/ and compare with the baseline;
//                         for anything that changed beyond the threshold, write a side-by-side image
//                         (baseline | current | difference in red) into docs/_review/qa/diff/ and list it in
//                         diff.json. Exits 1 when something changed, was added or went missing.
//
// Runs are deterministic: reduced motion, animations and transitions off, caret hidden, fonts
// loaded, a fixed Date. PAGES, QA_VIEWPORTS, QA_THEMES narrow the set as in qa:sweep.
// QA_DIFF_PIXELS (default 0.05% of the image, at least 20 px) and QA_DIFF_DELTA (per-channel
// difference that counts, default 24 of 255) set the threshold.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OUT, ensureServer, loadPlaywright, openPage, pool, qaMatrix, qaPages, readJson, rel, warm, writeJson } from "./sweep-lib.mjs";

const mode = process.argv.includes("--diff") ? "diff" : "baseline";
const BASE_DIR = path.join(OUT, "baseline");
const CUR_DIR = path.join(OUT, "current");
const DIFF_DIR = path.join(OUT, "diff");
const MANIFEST = path.join(OUT, "baseline.json");
const DELTA = Number(process.env.QA_DIFF_DELTA ?? 24);
const MIN_PIXELS = 20;
const RATIO = Number(process.env.QA_DIFF_PIXELS ?? 0.0005);

const slug = (s) => s.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

const t0 = Date.now();
const server = await ensureServer(`qa:${mode}`);
const matrix = qaMatrix();
await warm(server.base, qaPages());
const outDir = mode === "baseline" ? BASE_DIR : CUR_DIR;
const full = !process.env.PAGES && !process.env.QA_VIEWPORTS && !process.env.QA_THEMES;
if (full) rmSync(outDir, { recursive: true, force: true });
if (mode === "diff") rmSync(DIFF_DIR, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const shots = {}; // key -> { file, hash, width, height }
const failures = [];

await pool(matrix, Number(process.env.QA_CONCURRENCY ?? 4), async (run) => {
  let ctx;
  try {
    const o = await openPage(browser, server.base, run.page, run);
    ctx = o.ctx;
    const { page } = o;
    // Targets: every preview frame with its example id; else the page's <main>.
    const targets = await page.evaluate(() => {
      const frames = [...document.querySelectorAll("[data-preview-frame]")];
      const seen = new Map();
      const list = frames.map((f, i) => {
        const ex = f.querySelector("[data-example]")?.dataset.example || f.closest("section[aria-labelledby]")?.getAttribute("aria-labelledby") || "hero";
        const n = (seen.get(ex) ?? 0) + 1;
        seen.set(ex, n);
        f.setAttribute("data-qa-shot", String(i));
        return { sel: `[data-qa-shot="${i}"]`, example: n > 1 ? `${ex}-${n}` : ex };
      });
      return list.length ? list : [{ sel: "main", example: "page" }];
    });
    for (const t of targets) {
      const key = `${run.page}#${t.example}@${run.viewport}-${run.theme}`;
      const file = path.join(outDir, slug(run.page), `${t.example}--${run.viewport}-${run.theme}.png`);
      mkdirSync(path.dirname(file), { recursive: true });
      const loc = page.locator(t.sel).first();
      await loc.scrollIntoViewIfNeeded();
      const buf = await loc.screenshot({ path: file, animations: "disabled", caret: "hide", timeout: 30000 });
      const size = await loc.boundingBox();
      shots[key] = { page: run.page, example: t.example, viewport: run.viewport, theme: run.theme, file: rel(file), hash: sha(buf), width: Math.round(size?.width ?? 0), height: Math.round(size?.height ?? 0) };
    }
  } catch (e) {
    failures.push(`${run.page} ${run.viewport} ${run.theme}: ${String(e).split("\n")[0]}`);
  } finally {
    await ctx?.close().catch(() => {});
  }
});

if (mode === "baseline") {
  const prev = full ? {} : readJson(MANIFEST, {}).shots ?? {};
  const date = new Date().toISOString();
  const all = { ...prev };
  for (const [k, v] of Object.entries(shots)) all[k] = { ...v, date };
  writeJson(MANIFEST, { date, base: server.base, count: Object.keys(all).length, shots: Object.fromEntries(Object.entries(all).sort(([a], [b]) => a.localeCompare(b))) });
  await browser.close();
  server.stop();
  console.log(`qa:baseline: ${Object.keys(shots).length} screenshots in ${Math.round((Date.now() - t0) / 1000)}s → ${path.relative(process.cwd(), MANIFEST)}`);
  if (failures.length) console.log(`${failures.length} run(s) failed:\n  ${failures.join("\n  ")}`);
  process.exit(failures.length ? 1 : 0);
}

// ---- diff ------------------------------------------------------------------------------------
const manifest = readJson(MANIFEST, null);
if (!manifest) {
  console.error("qa:diff: no baseline yet. Run npm run qa:baseline first.");
  process.exit(2);
}
const root = path.join(OUT, "..", "..", "..");
const abs = (p) => path.join(root, p);
// Compare in a blank page: decode both PNGs on a canvas, count differing pixels, draw the
// side-by-side (baseline | current | difference) and return it as a PNG.
const cmpCtx = await browser.newContext({ deviceScaleFactor: 1 });
const cmp = await cmpCtx.newPage();
async function compare(a, b) {
  return cmp.evaluate(
    async ([a64, b64, delta]) => {
      const load = (src) => new Promise((res, rej) => Object.assign(new Image(), { onload() { res(this); }, onerror: rej, src }));
      const [A, B] = await Promise.all([load(`data:image/png;base64,${a64}`), load(`data:image/png;base64,${b64}`)]);
      const w = Math.max(A.width, B.width);
      const h = Math.max(A.height, B.height);
      const data = (img) => {
        const c = new OffscreenCanvas(w, h);
        const x = c.getContext("2d");
        x.drawImage(img, 0, 0);
        return x.getImageData(0, 0, w, h).data;
      };
      const da = data(A);
      const db = data(B);
      const out = new OffscreenCanvas(w * 3 + 16, h);
      const o = out.getContext("2d");
      o.fillStyle = "#ffffff";
      o.fillRect(0, 0, out.width, h);
      o.drawImage(A, 0, 0);
      o.drawImage(B, w + 8, 0);
      // The difference: the current image faded, changed pixels in red.
      o.globalAlpha = 0.25;
      o.drawImage(B, 2 * w + 16, 0);
      o.globalAlpha = 1;
      const diff = o.getImageData(2 * w + 16, 0, w, h);
      let n = 0;
      for (let i = 0; i < da.length; i += 4) {
        const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3]));
        if (d > delta) {
          n++;
          diff.data[i] = 255;
          diff.data[i + 1] = 0;
          diff.data[i + 2] = 0;
          diff.data[i + 3] = 255;
        }
      }
      o.putImageData(diff, 2 * w + 16, 0);
      const blob = await out.convertToBlob({ type: "image/png" });
      const buf = new Uint8Array(await blob.arrayBuffer());
      let s = "";
      for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return { n, area: w * h, sameSize: A.width === B.width && A.height === B.height, sizeA: `${A.width}×${A.height}`, sizeB: `${B.width}×${B.height}`, png: btoa(s) };
    },
    [a.toString("base64"), b.toString("base64"), DELTA],
  );
}

const results = { changed: [], added: [], missing: [], same: 0 };
for (const [key, cur] of Object.entries(shots).sort(([a], [b]) => a.localeCompare(b))) {
  const was = manifest.shots[key];
  if (!was || !existsSync(abs(was.file))) {
    results.added.push({ key, current: cur.file });
    continue;
  }
  // Compare with the baseline file on disk (the manifest hash only records what was approved).
  const baseBuf = readFileSync(abs(was.file));
  if (sha(baseBuf) === cur.hash) {
    results.same++;
    continue;
  }
  const r = await compare(baseBuf, readFileSync(abs(cur.file)));
  const limit = Math.max(MIN_PIXELS, r.area * RATIO);
  if (r.sameSize && r.n <= limit) {
    results.same++;
    continue;
  }
  const file = path.join(DIFF_DIR, slug(cur.page), `${cur.example}--${cur.viewport}-${cur.theme}.png`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(r.png, "base64"));
  results.changed.push({ key, page: cur.page, example: cur.example, viewport: cur.viewport, theme: cur.theme, pixels: r.n, percent: Math.round((r.n / r.area) * 10000) / 100, size: r.sameSize ? r.sizeB : `${r.sizeA} → ${r.sizeB}`, baseline: was.file, current: cur.file, diff: rel(file) });
}
// Missing: in the baseline, inside the matrix just shot, but not shot now.
const covered = new Set(matrix.map((m) => `${m.page}@${m.viewport}-${m.theme}`));
for (const [key, was] of Object.entries(manifest.shots)) if (covered.has(`${was.page}@${was.viewport}-${was.theme}`) && !shots[key]) results.missing.push({ key, baseline: was.file });

await browser.close();
server.stop();
writeJson(path.join(OUT, "diff.json"), { date: new Date().toISOString(), baselineDate: manifest.date, threshold: { delta: DELTA, pixels: `max(${MIN_PIXELS}, ${RATIO * 100}% of the image)` }, ...results, failures });
console.log(`qa:diff: ${Object.keys(shots).length} screenshots, ${results.same} unchanged, ${results.changed.length} changed, ${results.added.length} new, ${results.missing.length} missing (${Math.round((Date.now() - t0) / 1000)}s)`);
for (const c of results.changed) console.log(`  changed  ${c.key}  ${c.pixels} px (${c.percent}%) ${c.size}  → ${c.diff}`);
for (const a of results.added) console.log(`  new      ${a.key}`);
for (const m of results.missing) console.log(`  missing  ${m.key}`);
if (failures.length) console.log(`${failures.length} run(s) failed:\n  ${failures.join("\n  ")}`);
process.exit(results.changed.length || results.added.length || results.missing.length || failures.length ? 1 : 0);
