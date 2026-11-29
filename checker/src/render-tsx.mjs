// Render a React/Tailwind screen file (.tsx) to a static HTML page, so the render engine and the
// report can look at code that has no running server: TypeScript compiles it, react-dom/server
// renders its default export, Tailwind with the RSSB preset builds its CSS, tokens.css is inlined.
// `@/components/ui/<id>` resolves to the registry source and `@/lib/cn` to docs/lib/cn.ts, as in a
// product set up with `rssb init`. No new dependencies: everything comes from docs/node_modules.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DOCS, requireDocs, ts } from "./paths.mjs";
import { classStrings, classTokens, parse } from "./jsx.mjs";
import { detectScale } from "./scale.mjs";
import { lintUsage } from "./static.mjs";

const SHIMS = path.join(path.dirname(fileURLToPath(import.meta.url)), "shims");
const ICON_LIBRARY = /^(lucide-react|lucide|react-icons(\/.*)?|@heroicons\/.+|iconsax-react|@phosphor-icons\/.+|phosphor-react|@tabler\/icons-react|react-feather|@radix-ui\/react-icons)$/;
let hooked = false;
// Source text to compile instead of the file on disk (a stock screen with its classes prefixed).
const overrides = new Map();
function hook() {
  if (hooked) return;
  hooked = true;
  const T = ts();
  const compile = (module, filename) => {
    const src = overrides.get(filename) ?? readFileSync(filename, "utf8");
    const out = T.transpileModule(src, { fileName: filename, compilerOptions: { jsx: T.JsxEmit.ReactJSX, module: T.ModuleKind.CommonJS, target: T.ScriptTarget.ES2020, esModuleInterop: true } });
    module._compile(out.outputText, filename);
  };
  Module._extensions[".tsx"] = compile;
  Module._extensions[".ts"] = compile;
  const original = Module._resolveFilename;
  const alias = (req) => {
    if (req === "@/lib/cn") return path.join(DOCS, "lib", "cn.ts");
    let m = /^@\/components\/ui\/([\w-]+)$/.exec(req);
    if (m) return path.join(DOCS, "registry", "ui", `${m[1]}.tsx`);
    m = /^@\/components\/illustrations(?:\/([\w-]+))?$/.exec(req);
    if (m) {
      const dir = path.join(DOCS, "registry", "illustrations");
      const f = m[1] ? path.join(dir, `${m[1]}.tsx`) : ["index.tsx", "index.ts"].map((x) => path.join(dir, x)).find(existsSync);
      return f && existsSync(f) ? f : null;
    }
    return null;
  };
  Module._resolveFilename = function (request, parent, ...rest) {
    const a = alias(request);
    if (a) return a;
    if (request === "next/link") return path.join(SHIMS, "next-link.cjs");
    try {
      return original.call(this, request, parent, ...rest);
    } catch (e) {
      // bare imports from a fixture or product folder: resolve them from docs/node_modules
      if (!request.startsWith(".") && !path.isAbsolute(request)) {
        try {
          return requireDocs.resolve(request);
        } catch (e2) {
          if (ICON_LIBRARY.test(request)) return path.join(SHIMS, "icon-library.cjs");
          throw e2;
        }
      }
      throw e;
    }
  };
}

/**
 * Prefix every class of a screen file (p-4 -> s-p-4, md:text-sm -> md:s-text-sm, -mt-2 -> -s-mt-2), so
 * a stock-Tailwind screen that already uses RSSB components can be drawn as it is: its own classes
 * with stock Tailwind (prefix s-), the components with the RSSB preset.
 */
export function prefixClasses(text, file, prefix = "s-") {
  const sf = parse(text, file);
  const edits = [];
  for (const cs of classStrings(sf)) for (const t of classTokens(cs.raw, cs.start)) {
    if (!t.util || t.util.startsWith("[") || t.token.includes("${")) continue;
    const head = t.variants.length ? t.variants.join(":") + ":" : "";
    let seg = t.token.slice(head.length);
    const imp = seg.startsWith("!") ? "!" : "";
    seg = seg.slice(imp.length);
    const neg = seg.startsWith("-") ? "-" : "";
    edits.push({ start: t.index, end: t.index + t.token.length, text: head + imp + neg + prefix + seg.slice(neg.length) });
  }
  let out = text;
  for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

/** Render `file`'s default export (or `exportName`) to HTML. Returns { html, path } (path when `out` given). */
export async function renderTsx(file, { out, theme = "light", width, exportName = "default", title, tailwind = "auto" } = {}) {
  // tailwind: "auto" (by the file's scale), "rssb", "stock" or "mixed"
  hook();
  file = path.resolve(file);
  const req = createRequire(file);
  for (const k of Object.keys(req.cache)) if (!k.includes("node_modules")) delete req.cache[k];
  const React = requireDocs("react");
  const { renderToStaticMarkup } = requireDocs("react-dom/server");
  const source = readFileSync(file, "utf8");
  // How the product draws it: a screen on the RSSB scale with the preset; a stock-Tailwind screen
  // (scale.mjs) with stock Tailwind, and its RSSB components, if it has any, with the preset.
  let mode = tailwind;
  if (tailwind === "auto") {
    const { loadContext } = await lintUsage();
    const scale = detectScale(source, file, loadContext()).scale;
    mode = scale === "rssb" ? "rssb" : /from ["']@\/components\/ui\//.test(source) ? "mixed" : "stock";
  }
  if (mode === "mixed") overrides.set(file, prefixClasses(source, file));
  let mod;
  try {
    mod = req(file);
  } finally {
    overrides.delete(file);
  }
  const Comp = mod[exportName] ?? mod.default ?? Object.values(mod).find((v) => typeof v === "function");
  if (!Comp) throw new Error(`${file}: no component to render`);
  const body = renderToStaticMarkup(React.createElement(Comp));
  const onRssb = mode !== "stock";
  const css = await buildCss(body, mode);
  const html = `<!doctype html>
<html lang="en" data-theme="${theme}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title ?? path.basename(file)}</title>
<style>${css}</style></head>
<body${onRssb ? ' class="bg-page text-primary font-sans text-content-regular"' : ""}${width ? ` style="max-width:${width}px"` : ""}>${body}</body></html>`;
  if (out) {
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, html);
  }
  return { html, path: out ?? null };
}

async function buildCss(content, mode = "rssb") {
  const postcss = requireDocs("postcss");
  const tailwind = requireDocs("tailwindcss");
  const preset = requireDocs(path.join(DOCS, "registry", "tailwind", "rssb-preset.cjs"));
  const tokens = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
  const raw = [{ raw: content, extension: "html" }];
  const build = async (config) => (await postcss([tailwind(config)]).process("@tailwind base;\n@tailwind components;\n@tailwind utilities;", { from: undefined })).css;
  const rssb = { presets: [preset], content: raw, darkMode: ["class", '[data-theme="dark"]'] };
  if (mode === "stock") return `${tokens}\n${await build({ content: raw })}`;
  if (mode === "mixed") return `${tokens}\n${await build(rssb)}\n${await build({ content: raw, prefix: "s-", corePlugins: { preflight: false } })}`;
  return `${tokens}\n${await build(rssb)}`;
}
