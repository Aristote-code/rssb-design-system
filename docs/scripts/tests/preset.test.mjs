// Tailwind preset checks (no browser).
// 1. The preset (registry/tailwind/rssb-preset.cjs) is what npm run tokens writes from tokens.json.
// Also: sm: md: lg: are the breakpoint-* tokens (no xl, 2xl) and z-* classes read the layer tokens.
// 2. Classes are token names: every semantic colour token has its class; no primitive has one.
// 3. No collision with the docs chrome: every preset class generates exactly the same CSS under the
//    docs config (preset + chrome keys) as under the preset alone, so a chrome key can never
//    change what an RSSB class means. tailwind.config.ts also refuses to load on a collision.
// 4. Tailwind defaults that would bypass the scale are gone (p-6, bg-blue-600, rounded-2xl, font-bold).
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DOCS, ROOT, check, done, section } from "./_lib.mjs";

const req = createRequire(path.join(DOCS, "package.json"));
const postcss = req("postcss");
const tailwind = req("tailwindcss");
const loadConfig = req("tailwindcss/loadConfig");
const presetFile = path.join(DOCS, "registry", "tailwind", "rssb-preset.cjs");
const preset = req(presetFile);
const tokens = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
const classes = JSON.parse(readFileSync(path.join(DOCS, "registry", "tailwind", "rssb-classes.json"), "utf8")).classes;

section("GENERATED");
{
  const { presetSource } = await import(pathToFileURL(path.join(DOCS, "scripts", "build-preset.mjs")).href);
  check(readFileSync(presetFile, "utf8") === presetSource(tokens), "rssb-preset.cjs matches tokens.json (run npm run tokens if not)");
}

section("NAMES");
{
  const semantic = tokens.color.tokens.filter((t) => /^(text|bg|border|icon)-/.test(t.name)).map((t) => t.name);
  const have = new Set(classes.map((c) => c.class));
  const missing = semantic.filter((t) => !have.has(t.startsWith("icon-") ? `text-${t}` : t));
  check(missing.length === 0, `all ${semantic.length} semantic colour tokens have a class of the same name`, missing);
  const primitives = tokens.color.tokens.filter((t) => !/^(text|bg|border|icon)-/.test(t.name)).map((t) => t.name);
  const leaked = classes.filter((c) => primitives.some((p) => c.class.endsWith(`-${p}`)));
  check(leaked.length === 0, `no class for any of the ${primitives.length} primitives`, leaked.map((c) => c.class));
}

async function css(config, list) {
  const out = await postcss([tailwind({ ...config, content: [{ raw: list.join(" ") }], corePlugins: { ...(config.corePlugins ?? {}), preflight: false } })]).process("@tailwind utilities;", { from: undefined });
  return out.css;
}
/** selector -> declarations, for one class at a time. */
const rules = (text) => new Map([...text.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => [m[1].trim(), m[2].replace(/\s+/g, " ").trim()]));

section("NO COLLISION WITH THE DOCS CHROME");
{
  const docsConfig = loadConfig(path.join(DOCS, "tailwind.config.ts"));
  const list = classes.map((c) => c.class).concat(["p-0", "p-2", "p-24", "gap-8", "m-64", "rounded-full", "border", "text-icon-strong", "focus-ring"]);
  const [alone, docs] = await Promise.all([css({ presets: [preset] }, list), css(docsConfig, list)]);
  const a = rules(alone);
  const d = rules(docs);
  const differ = [...a].filter(([sel, decl]) => d.get(sel) !== decl).map(([sel]) => sel);
  check(a.size > 100 && differ.length === 0, `${a.size} preset rules are identical under the docs config`, differ.slice(0, 8));
}

section("TAILWIND DEFAULTS REMOVED");
{
  const off = ["p-6", "p-5", "gap-3", "bg-blue-600", "text-gray-500", "bg-white", "rounded-2xl", "shadow-lg", "font-bold", "leading-6", "text-sm", "bg-primary-600", "text-neutral-500", "z-10", "z-50"];
  const out = await css({ presets: [preset] }, off);
  const made = off.filter((c) => out.includes(`.${c.replace(/[:/]/g, "\\$&")}`));
  check(made.length === 0, `no class for ${off.join(", ")}`, made);
}

section("BREAKPOINTS AND LAYERS (tokens breakpoint-*, z-*)");
{
  const bps = tokens.breakpoint.tokens;
  const out = await css({ presets: [preset] }, [...bps.map((t) => `${t.name.slice(11)}:p-16`), "xl:p-16", "2xl:p-16", ...tokens.layer.tokens.map((t) => t.name)]);
  for (const t of bps) check(out.includes(`@media (min-width: ${t.value})`), `${t.name.slice(11)}: is min-width ${t.value} (${t.name})`);
  check(!out.includes("1280px") && !out.includes("1536px"), "no xl: or 2xl: screen in the preset");
  for (const t of tokens.layer.tokens) check(out.includes(`.${t.name} {\n  z-index: var(--rssb-${t.name})`) || out.includes(`.${t.name}{z-index:var(--rssb-${t.name})`) || new RegExp(`\\.${t.name}\\s*\\{\\s*z-index:\\s*var\\(--rssb-${t.name}\\)`).test(out), `${t.name} sets z-index: var(--rssb-${t.name}) (${t.value})`);
}

done("preset");
