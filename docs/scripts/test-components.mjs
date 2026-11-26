// Runs every test in scripts/tests/*.test.mjs (files starting with _ are helpers), one after the
// other, and fails if any fails. Tests are DISCOVERED: a new component adds tests/<id>.test.mjs and
// nothing else. Usage: npm run test:components [-- baseUrl] [-- --only button,icon]
//
// Browser tests use the docs server on :3310, or start `next dev` there (on :3319 when :3310 is
// taken by a server that does not answer). A base URL argument, or VERIFY_BASE=<url> in the
// environment (the argument wins), skips that and uses the given server.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;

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
const results = [];
for (const f of files) {
  console.log(`\n==== test:components ${f}`);
  const r = spawnSync(process.execPath, [path.join(TESTS, f), server.base], { cwd: DOCS, stdio: "inherit", env });
  results.push([f, r.status === 0]);
}
server.stop();
console.log(`\ntest:components: ${results.filter(([, ok]) => ok).length}/${results.length} test files pass`);
for (const [f, ok] of results) console.log(`  ${ok ? "pass" : "FAIL"}  ${f}`);
process.exit(results.every(([, ok]) => ok) ? 0 : 1);
