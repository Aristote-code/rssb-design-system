// Runs every test in scripts/tests/*.test.mjs (files starting with _ are helpers), several at a
// time, and fails if any fails. Tests are DISCOVERED: a new component adds tests/<id>.test.mjs and
// nothing else. Usage: npm run test:components [-- baseUrl] [-- --only button,icon] [-- --changed]
//   --jobs N (or TEST_JOBS=N): how many test files run at once (default 4; 1 = one after the other).
//   --changed: only the components whose files differ from git HEAD (all tests when a shared file
//   changed: tokens, the preset, docs chrome, test helpers, globals.css).
// Each file's output is printed in one block when it finishes, so parallel runs stay readable.
//
// Browser tests use the docs server on :3310, or start `next dev` there (on :3319 when :3310 is
// taken by a server that does not answer). A base URL argument, or VERIFY_BASE=<url> in the
// environment (the argument wins), skips that and uses the given server.
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { routes } from "./tests/_lib.mjs";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TESTS = path.join(DOCS, "scripts", "tests");
const PORT = 3310;
const FALLBACK_PORT = 3319;
const args = process.argv.slice(2);
const fromEnv = process.env.VERIFY_BASE?.trim();
if (fromEnv && !/^https?:\/\//.test(fromEnv)) {
  console.error(`test:components: VERIFY_BASE must be a URL such as http://localhost:3310 (got "${fromEnv}")`);
  process.exit(2);
}
const given = (args.find((a) => /^https?:/.test(a)) ?? fromEnv)?.replace(/\/+$/, "") || undefined;
let only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const jobsArg = args.includes("--jobs") ? Number(args[args.indexOf("--jobs") + 1]) : Number(process.env.TEST_JOBS || 4);
const JOBS = Math.max(1, Number.isFinite(jobsArg) ? jobsArg : 4);

// --changed: component ids from files that differ from HEAD (staged, unstaged or untracked).
if (args.includes("--changed")) {
  const out = execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: DOCS, encoding: "utf8" });
  const paths = out.split("\n").filter(Boolean).map((l) => l.slice(3).trim().replace(/^"|"$/g, ""));
  const SHARED = /^(tokens\/|docs\/registry\/tailwind\/|docs\/components\/|docs\/lib\/|docs\/app\/(globals\.css|tokens\.css|layout\.tsx)|docs\/scripts\/tests\/_lib\.mjs)/;
  if (paths.some((p) => SHARED.test(p))) {
    console.log("test:components --changed: a shared file changed, running every test");
  } else {
    const ids = new Set();
    for (const p of paths) {
      const m =
        p.match(/^docs\/registry\/ui\/([\w-]+)\.tsx$/) ??
        p.match(/^docs\/app\/components\/([\w-]+)\//) ??
        p.match(/^docs\/scripts\/(?:tests|spec-meta)\/([\w-]+)\.(?:test\.mjs|json)$/) ??
        p.match(/^specs\/([\w-]+)\.(?:md|spec\.json)$/);
      if (m) ids.add(m[1]);
    }
    if (ids.size) ids.add("site").add("preview-centre");
    only = [...ids];
    console.log(`test:components --changed: ${only.length ? only.join(", ") : "nothing changed"}`);
    if (!only.length) process.exit(0);
  }
}

function playwrightPath() {
  if (process.env.PLAYWRIGHT_PATH) return process.env.PLAYWRIGHT_PATH;
  try {
    createRequire(path.join(DOCS, "package.json")).resolve("playwright");
    return null;
  } catch {}
  const fallback = path.join(os.homedir(), ".claude", "skills", "extract-site", "node_modules", "playwright");
  if (existsSync(fallback)) return fallback;
  console.error("test:components: Playwright not found. Install it in docs/ or set PLAYWRIGHT_PATH to a playwright package folder.");
  process.exit(1);
}
async function up(base) {
  try {
    return (await fetch(base + "/introduction", { signal: AbortSignal.timeout(5000) })).ok;
  } catch {
    return false;
  }
}
const portTaken = (port) =>
  new Promise((resolve) => {
    const s = net.connect({ port, host: "127.0.0.1" });
    s.once("connect", () => (s.destroy(), resolve(true)));
    s.once("error", () => resolve(false));
  });
async function ensureServer() {
  if (given) {
    console.log(`test:components: using ${given} (${args.some((a) => /^https?:/.test(a)) ? "URL argument" : "VERIFY_BASE"})`);
    return { base: given, stop: () => {} };
  }
  const base = `http://localhost:${PORT}`;
  if (await up(base)) {
    console.log(`test:components: using the server already on ${base}`);
    return { base, stop: () => {} };
  }
  const taken = await portTaken(PORT);
  const port = taken ? FALLBACK_PORT : PORT;
  const url = `http://localhost:${port}`;
  if (taken) console.log(`test:components: :${PORT} is taken but does not answer; leaving it alone`);
  console.log(`test:components: starting next dev on ${url}`);
  const env = { ...process.env, ...(taken ? { NEXT_DIST_DIR: ".next-build" } : {}) };
  const child = spawn(path.join(DOCS, "node_modules", ".bin", "next"), ["dev", "--port", String(port)], { cwd: DOCS, stdio: "ignore", detached: true, env });
  for (let i = 0; i < 120; i++) {
    if (await up(url)) return { base: url, stop: () => process.kill(-child.pid, "SIGTERM") };
    await new Promise((r) => setTimeout(r, 1000));
  }
  process.kill(-child.pid, "SIGTERM");
  console.error(`test:components: next dev did not answer on :${port} within 120s`);
  process.exit(1);
}

const files = readdirSync(TESTS)
  .filter((f) => f.endsWith(".test.mjs") && !f.startsWith("_"))
  .filter((f) => !only || only.includes(f.replace(".test.mjs", "")))
  .sort();
const env = { ...process.env };
const pw = playwrightPath();
if (pw) env.PLAYWRIGHT_PATH = pw;
const server = await ensureServer();
// Warm-up: a dev server compiles each page on first request. Load every page (and component
// fixtures page) once, a few at a time, so parallel test files do not all wait on compiling.
{
  const t = Date.now();
  const urls = routes().flatMap((r) => (r.startsWith("/components/") ? [r, `${r}/fixtures`] : [r]));
  const q = [...urls];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (q.length) {
      const u = q.shift();
      try { await fetch(server.base + u, { signal: AbortSignal.timeout(180000) }); } catch {}
    }
  }));
  console.log(`test:components: warmed ${urls.length} pages in ${Math.round((Date.now() - t) / 1000)}s`);
}
const results = [];
// Each file runs in its own Node process; up to JOBS at once, output buffered per file.
const runOne = (f) =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(TESTS, f), server.base], { cwd: DOCS, env });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => {
      process.stdout.write(`\n==== test:components ${f}\n${out}`);
      resolve([f, code === 0]);
    });
  });
const queue = [...files];
const started = Date.now();
await Promise.all(
  Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
    while (queue.length) results.push(await runOne(queue.shift()));
  }),
);
results.sort(([a], [b]) => a.localeCompare(b));
console.log(`\ntest:components: ${files.length} files, ${JOBS} at a time, ${Math.round((Date.now() - started) / 1000)}s`);
server.stop();
console.log(`\ntest:components: ${results.filter(([, ok]) => ok).length}/${results.length} test files pass`);
for (const [f, ok] of results) console.log(`  ${ok ? "pass" : "FAIL"}  ${f}`);
process.exit(results.every(([, ok]) => ok) ? 0 : 1);
