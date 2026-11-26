// Runs every check in order and stops at the first failure.
// Usage: npm run verify   (from docs/)
//
//  1 tokens            7 check:docs
//  2 validate:tokens   8 test:lint-usage
//  3 check:tokens      9 test:components (every scripts/tests/*.test.mjs; browser tests use :3310,
//  4 check:contrast                       or start `next dev` there, or on :3319 when :3310 is
//  5 icons --check                        taken by a server that does not answer)
//  6 specs --check    10 build           (into .next-build, so a running dev server is untouched)
//                     11 check:export    (the static export, served as Netlify serves it: every page
//                                         hydrates with no console or page error, in every theme and
//                                         saved-preference state)
//                     12 check:llms -- --no-build
//
// test:components needs Playwright: a local `playwright` install, PLAYWRIGHT_PATH, or the copy in
// ~/.claude/skills/extract-site/node_modules/playwright (this machine's default). VERIFY_BASE=<url>
// runs the browser tests against that server instead.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const STEPS = [
  ["tokens"],
  ["validate:tokens"],
  ["check:tokens"],
  ["check:contrast"],
  ["icons", "--check"],
  ["specs", "--check"],
  ["check:docs"],
  ["test:lint-usage"],
  ["test:components"],
  ["build"],
  ["check:export"],
  ["check:llms", "--no-build"],
];

const started = Date.now();
for (const [i, [script, ...args]] of STEPS.entries()) {
  const label = `npm run ${script}${args.length ? " -- " + args.join(" ") : ""}`;
  console.log(`\n==== ${i + 1}/${STEPS.length} ${label}`);
  const env = { ...process.env };
  const extra = script === "test:components" && process.env.VERIFY_BASE ? [process.env.VERIFY_BASE] : [];
  if (script === "build") env.NEXT_DIST_DIR = env.NEXT_DIST_DIR || ".next-build";
  const all = [...args, ...extra];
  const r = spawnSync("npm", ["run", "--silent", script, ...(all.length ? ["--", ...all] : [])], { cwd: DOCS, stdio: "inherit", env });
  if (r.status !== 0) {
    console.error(`\nverify: FAILED at step ${i + 1}/${STEPS.length}: ${label}`);
    process.exit(r.status || 1);
  }
}
console.log(`\nverify: all ${STEPS.length} checks pass (${Math.round((Date.now() - started) / 1000)}s)`);
