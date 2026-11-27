// npm run qa:visual: the whole visual QA in one go: the sweep (qa:sweep), reference parity
// (qa:parity, worker B's part, when its script exists) and the merged report (qa:report --gate).
// Exits 1 when any `error` finding is not in docs/scripts/qa/allow.json.
//
// One docs server for all parts: QA_BASE or a URL argument, else :3310 when it answers, else its
// own `next dev` (stopped at the end). Arguments after `--` go to the sweep (--no-focus, --no-crops).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { QA, ensureServer } from "./sweep-lib.mjs";

const t0 = Date.now();
const server = await ensureServer("qa:visual");
const env = { ...process.env, QA_BASE: server.base };
const pass = process.argv.slice(2).filter((a) => !/^https?:\/\//.test(a));
const step = (label, file, args = []) => {
  console.log(`\n==== qa:visual ${label}`);
  const r = spawnSync(process.execPath, [path.join(QA, file), ...args], { stdio: "inherit", env, cwd: path.join(QA, "..", "..") });
  return r.status ?? 1;
};
const sweep = step("sweep", "sweep.mjs", pass);
const parity = existsSync(path.join(QA, "parity.mjs")) ? step("parity", "parity.mjs", ["--base", server.base]) : null;
server.stop();
const report = step("report", "report.mjs", ["--gate"]);
console.log(`\nqa:visual: sweep exit ${sweep}, parity ${parity === null ? "not present" : `exit ${parity}`}, report exit ${report} (${Math.round((Date.now() - t0) / 1000)}s)`);
process.exit(report || (sweep ? 1 : 0));
