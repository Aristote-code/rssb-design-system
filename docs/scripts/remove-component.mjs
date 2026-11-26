// Removes a component scaffolded by npm run new:component, then regenerates the specs and the
// DESIGN.md Components table. Usage (from docs/): npm run remove:component -- <id>
// Deletes registry/ui/<id>.tsx, app/components/<id>/ (page and fixtures), scripts/spec-meta/<id>.json,
// specs/<id>.md, specs/<id>.spec.json and scripts/tests/<id>.test.mjs. Refuses an approved
// component (status other than "draft") unless --force is given.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.join(DOCS, "..");
const id = process.argv[2];
const force = process.argv.includes("--force");
if (!id || !/^[a-z][a-z0-9-]*$/.test(id)) {
  console.error("Usage: npm run remove:component -- <id> [--force]");
  process.exit(1);
}
const meta = path.join(DOCS, "scripts", "spec-meta", `${id}.json`);
if (!existsSync(meta)) {
  console.error(`remove:component: scripts/spec-meta/${id}.json does not exist`);
  process.exit(1);
}
const status = JSON.parse(readFileSync(meta, "utf8")).status;
if (status !== "draft" && !force) {
  console.error(`remove:component: ${id} is "${status}", not a draft. Pass --force to remove it anyway.`);
  process.exit(1);
}
for (const rel of [`docs/registry/ui/${id}.tsx`, `docs/app/components/${id}`, `docs/scripts/spec-meta/${id}.json`, `specs/${id}.md`, `specs/${id}.spec.json`, `docs/scripts/tests/${id}.test.mjs`]) {
  const p = path.join(ROOT, rel);
  if (!existsSync(p)) continue;
  rmSync(p, { recursive: true, force: true });
  console.log(`removed ${rel}`);
}
// Generated route types still name the removed pages and would fail the next type check:
// drop the production build's types (the next build writes them again) and the dev server's
// types for this component.
for (const p of [path.join(DOCS, ".next-build", "types"), path.join(DOCS, ".next", "types", "app", "components", id)]) {
  if (existsSync(p)) {
    rmSync(p, { recursive: true, force: true });
    console.log(`removed ${path.relative(ROOT, p)} (generated)`);
  }
}
const r = spawnSync("npm", ["run", "--silent", "specs"], { cwd: DOCS, stdio: "inherit" });
process.exit(r.status ?? 1);
