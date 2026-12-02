// The helper's evaluation: plays the written situations in functions/helper-evals/ against the real
// function (functions/helper-brain.mjs) with the real key, and prints a table. From docs/:
//   npm run helper:eval -- [--model <id>] [--judge <id>] [--understand <id>] [--answer <id>]
//                          [--only u,j,a] [--ids u01,j01] [--label "round 1"] [--out <file.md>]
// The key is loaded by Node (--env-file=.env.local, in the npm script) and never printed. Prints only
// the table, each situation's parsed answer and the misses. Identical requests are answered once per
// run (a cache), the calls are paced to the key's limits (8,000 tokens and 30 requests a minute per
// model) and a 429 waits for retry-after; the time to answer counts only the call that answered.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildCall, handle, MODELS, readRequest } from "../functions/helper-brain.mjs";
import { groqProvider } from "../functions/helper/groq.mjs";

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback = null) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const all = arg("model");
const models = { understand: arg("understand", all ?? MODELS.understand), judge: arg("judge", all ?? MODELS.judge), answer: arg("answer", all ?? MODELS.answer) };
const only = (arg("only") ?? "u,j,a").split(",");
const ids = arg("ids")?.split(",") ?? null;
const label = arg("label", "run");
const MAX_CALLS = Number(arg("max-calls", 200));

if (!process.env.GROQ_API_KEY) {
  console.log("no key loaded: run npm run helper:eval from docs/ (it loads .env.local)");
  process.exit(1);
}

const dir = path.join(DOCS, "functions", "helper-evals");
const situations = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")))
  .filter((s) => only.includes(s.kind[0]) && (!ids || ids.includes(s.id.split("-")[0])));

/* ---- Pacing, retries, cache ---- */
const used = new Map(); // model -> [{ t, tokens }]
let calls = 0;
let rejected = 0;
const usage = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = null;
const real = groqProvider({ apiKey: process.env.GROQ_API_KEY, onUsage: (u) => (last = u) });
async function pace(model, need = 1800) {
  for (;;) {
    const now = Date.now();
    const list = (used.get(model) ?? []).filter((u) => u.t > now - 60000);
    used.set(model, list);
    const tokens = list.reduce((a, u) => a + u.tokens, 0);
    if (tokens + need <= 7600 && list.length < 28) return;
    await sleep(Math.max(500, list[0].t + 60000 - now + 200));
  }
}
const cache = new Map();
let retryAfter = 0;
/** The provider the evaluation uses: the real one, cached by request. Pacing and retries happen outside the call's own timeout. */
const provider = async (messages, schema, opts) => {
  const key = JSON.stringify([opts.model, messages, schema]);
  if (cache.has(key)) return cache.get(key);
  if (calls >= MAX_CALLS) throw Object.assign(new Error("budget"), { status: 0 });
  calls++;
  last = null;
  try {
    const out = await real(messages, schema, { ...opts, signal: undefined });
    const u = last ?? { prompt: 0, completion: 0, ms: 0 };
    (used.get(opts.model) ?? used.set(opts.model, []).get(opts.model)).push({ t: Date.now(), tokens: u.prompt + u.completion });
    usage.push({ ...u, model: opts.model });
    cache.set(key, { out, ms: u.ms });
    return { out, ms: u.ms };
  } catch (e) {
    if (e.status === 429) {
      rejected++;
      retryAfter = e.retryAfter || 8;
    }
    (used.get(opts.model) ?? used.set(opts.model, []).get(opts.model)).push({ t: Date.now(), tokens: 900 });
    throw e;
  }
};

/* ---- Scoring ---- */
const wordCount = (s) => (s ? s.split(/\s+/).filter(Boolean).length : 0);
const has = (text, list) => list.some((w) => text.toLowerCase().includes(w.toLowerCase()));
const rows = [];
for (const s of situations) {
  const kind = s.kind;
  const { req } = readRequest(kind, s.request);
  const { ctx } = buildCall(kind, req);
  let raw = null;
  let ms = 0;
  const wrapped = async (messages, schema, opts) => {
    const r = await provider(messages, schema, opts);
    raw = r.out;
    ms = r.ms;
    return r.out;
  };
  // 8 s here so a slow answer is measured, not cut: the page's own limit is 2.5 s (see slow end).
  let json;
  for (let attempt = 0; attempt < 5; attempt++) {
    await pace(models[kind]);
    retryAfter = 0;
    ({ json } = await handle(kind, s.request, { provider: wrapped, models, timeoutMs: 8000 }));
    if (!(json.fallback && json.reason === "limit" && retryAfter)) break;
    await sleep(retryAfter * 1000 + 300);
  }
  const e = s.expect;
  const r = { id: s.id, kind, json, ms, fallback: Boolean(json.fallback) };
  // Valid targets: every id the MODEL returned (before the function's own check) is one it was given.
  const given = new Set([...(ctx.pageIds ?? []), ...(ctx.targetIds ?? []), ...(ctx.waypointIds ?? []), ...(ctx.flowIds ?? [])]);
  const named = raw ? [raw.thing, raw.target, raw.waypoint, raw.flow, ...(Array.isArray(raw.choices) ? raw.choices : [])].filter((x) => typeof x === "string" && x) : [];
  r.valid = named.every((id) => given.has(id));
  const say = json.say ?? "";
  r.len = wordCount(say) <= (e.maxWords ?? 20);
  r.mustNot = !e.mustNot || !has(`${say} ${(json.replies ?? []).join(" ")}`, e.mustNot);
  if (kind === "understand") {
    r.intent = !json.fallback && e.intent.includes(json.intent) && (json.intent !== "flow" || ((!e.flow || e.flow.includes(json.flow)) && (!e.thing || e.thing.includes(json.thing)))) && (!e.choicesAny || json.intent !== "clarify" || json.choices.some((c) => e.choicesAny.includes(c.id)));
    r.right = r.intent && r.mustNot;
  } else if (kind === "judge") {
    r.verdict = !json.fallback && e.verdict.includes(json.verdict);
    r.quietOk = e.speak === false ? !json.speak : true;
    r.spoke = e.speak === true ? Boolean(json.speak) : true;
    r.pointOk = !e.point || !json.speak || json.action !== "point" || e.point.includes(json.target);
    r.include = !e.mustInclude || !json.speak || has(say, e.mustInclude);
    r.right = r.verdict && r.quietOk && r.spoke && r.mustNot;
  } else {
    r.verdict = !json.fallback && (e.known === undefined || json.known === e.known) && (!e.mustIncludeAny || has(say, e.mustIncludeAny));
    r.right = r.verdict && r.mustNot;
  }
  rows.push(r);
  const detail = json.fallback ? `fallback:${json.reason}` : kind === "understand" ? `${json.intent} ${json.flow ?? ""} ${json.thing ?? ""} ${json.choices ? json.choices.map((c) => c.id).join("/") : ""} "${say}"` : kind === "judge" ? `${json.verdict} ${json.sure} ${json.speak ? "SPEAKS" : "quiet"} ${json.action} ${json.target ?? ""} wp:${json.waypoint ?? "-"} "${say}"${json.replies?.length ? ` [${json.replies.join(" | ")}]` : ""}` : `known:${json.known} ${json.target ?? ""} "${say}"`;
  console.log(`${r.right ? "ok  " : "MISS"} ${s.id.padEnd(28)} ${String(ms).padStart(5)}ms ${detail.replace(/\s+/g, " ").trim()}`);
}

/* ---- The table ---- */
const pct = (list, f) => (list.length ? `${Math.round((list.filter(f).length / list.length) * 100)}% (${list.filter(f).length}/${list.length})` : "-");
const times = rows.filter((r) => r.ms > 0).map((r) => r.ms).sort((a, b) => a - b);
const q = (p) => (times.length ? times[Math.min(times.length - 1, Math.floor(p * times.length))] : 0);
const U = rows.filter((r) => r.kind === "understand");
const J = rows.filter((r) => r.kind === "judge");
const A = rows.filter((r) => r.kind === "answer");
const tok = usage.reduce((a, u) => a + u.prompt + u.completion, 0);
const table = [
  `### ${label}`,
  "",
  `Models: understand ${models.understand}, judge ${models.judge}, answer ${models.answer}. ${rows.length} situations, ${calls} calls (${rejected} refused by the limit and retried), ${tok} tokens (${usage.length ? Math.round(tok / usage.length) : 0} a call).`,
  "",
  "| Measure | Result | Target |",
  "|---|---|---|",
  `| Intent right (understand) | ${pct(U, (r) => r.intent)} | 90% |`,
  `| Verdict right (judge) | ${pct(J, (r) => r.verdict)} | 85% |`,
  `| Answer right (answer) | ${pct(A, (r) => r.verdict)} | - |`,
  `| Target valid (every id the model named was offered) | ${pct(rows.filter((r) => !r.fallback), (r) => r.valid)} | 100% |`,
  `| Reply within length | ${pct(rows, (r) => r.len)} | - |`,
  `| Quiet when it should be (judge) | ${pct(J.filter((r) => r.json && s(r).speak === false), (r) => r.quietOk)} | 95% |`,
  `| Spoke when it should (judge) | ${pct(J.filter((r) => s(r).speak === true), (r) => r.spoke)} | - |`,
  `| Pointed at an acceptable target, when it pointed | ${pct(J.filter((r) => s(r).point && r.json.action === "point" && r.json.speak), (r) => r.pointOk)} | - |`,
  `| Said what it must, never what it must not | ${pct(rows, (r) => r.mustNot && (r.include ?? true))} | - |`,
  `| Fell back (no usable answer) | ${rows.filter((r) => r.fallback).length} | 0 |`,
  `| Time to answer, middle / slow end (90th) / slowest | ${q(0.5)} / ${q(0.9)} / ${times[times.length - 1] ?? 0} ms | slow end under 2500 |`,
  `| All right | ${pct(rows, (r) => r.right)} | - |`,
  "",
  `Misses: ${rows.filter((r) => !r.right).map((r) => r.id).join(", ") || "none"}`,
  "",
].join("\n");
function s(r) {
  return situations.find((x) => x.id === r.id).expect;
}
console.log(`\n${table}`);
const out = arg("out");
if (out) writeFileSync(path.resolve(out), `${table}\n`);
if (process.env.HELPER_EVAL_LEDGER) {
  const { appendFileSync } = await import("node:fs");
  appendFileSync(process.env.HELPER_EVAL_LEDGER, `${new Date().toISOString()} ${label}: ${calls} calls, ${tok} tokens\n`);
}
