// Runs every check in order and stops at the first failure.
// Usage: npm run verify   (from docs/)
//
//  1 tokens            7 check:docs
//  2 validate:tokens   8 test:lint-usage
//  3 check:tokens      9 test:checker    (the RSSB checker in ../checker: its rules, CLI, MCP, layout
//  4 check:contrast                       lookup and render checks, and the docs examples)
//  5 icons --check,   10 build           (into .next-build, so a running dev server is untouched)
//    flags --check
//  6 specs --check    11 test:components (every scripts/tests/*.test.mjs, 4 at a time, against a
//                                         production server started from .next-build on :3318:
//                                         pages load in milliseconds instead of compiling on
//                                         demand as `next dev` does)
//                     12 check:export    (the static export, served as Netlify serves it: every page
//                                         hydrates with no console or page error, in every theme and
//                                         saved-preference state)
//                     13 check:llms -- --no-build
//
// test:components and check:export need Playwright and axe-core, both devDependencies of docs/:
// `npm ci`, then `npx playwright install chromium` (PLAYWRIGHT_PATH and AXE_PATH override them; see
// scripts/lib/browser-deps.mjs). VERIFY_BASE=<url> runs the browser tests against that server instead.
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const STEPS = [
  ["tokens"],
  ["validate:tokens"],
  ["check:tokens"],
  ["check:contrast"],
  ["icons", "--check"],
  ["flags", "--check"],
  ["specs", "--check"],
  ["check:docs"],
  ["test:lint-usage"],
  ["test:checker"],
  ["build"],
  ["test:components"],
  ["check:export"],
  ["check:llms", "--no-build"],
];

const PROD_PORT = 3318;
let prod = null;
async function startProd() {
  const url = `http://localhost:${PROD_PORT}`;
  prod = spawn(path.join(DOCS, "node_modules", ".bin", "next"), ["start", "--port", String(PROD_PORT)], {
    cwd: DOCS,
    stdio: "ignore",
    detached: true,
    env: { ...process.env, NEXT_DIST_DIR: ".next-build" },
  });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url + "/introduction", { signal: AbortSignal.timeout(3000) })).ok) return url;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`verify: the production server did not answer on :${PROD_PORT}`);
}
const stopProd = () => {
  if (prod) try { process.kill(-prod.pid, "SIGTERM"); } catch {}
  prod = null;
};
process.on("exit", stopProd);

const started = Date.now();
for (const [i, [script, ...args]] of STEPS.entries()) {
  const label = `npm run ${script}${args.length ? " -- " + args.join(" ") : ""}`;
  console.log(`\n==== ${i + 1}/${STEPS.length} ${label}`);
  const env = { ...process.env };
  // Browser tests run against the production build (VERIFY_BASE=<url> overrides, e.g. a dev server).
  const testBase = script === "test:components" ? process.env.VERIFY_BASE || (await startProd()) : null;
  const extra = testBase ? [testBase] : [];
  if (testBase) console.log(`verify: browser tests use ${testBase}`);
  if (script === "build") env.NEXT_DIST_DIR = env.NEXT_DIST_DIR || ".next-build";
  const all = [...args, ...extra];
  const r = spawnSync("npm", ["run", "--silent", script, ...(all.length ? ["--", ...all] : [])], { cwd: DOCS, stdio: "inherit", env });
  if (script === "test:components") stopProd();
  if (r.status !== 0) {
    console.error(`\nverify: FAILED at step ${i + 1}/${STEPS.length}: ${label}`);
    process.exit(r.status || 1);
  }
}
console.log(`\nverify: all ${STEPS.length} checks pass (${Math.round((Date.now() - started) / 1000)}s)`);
