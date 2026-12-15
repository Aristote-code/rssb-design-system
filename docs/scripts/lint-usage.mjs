// Lints code that USES the RSSB design system (product screens, examples, docs pages).
// Usage: npm run lint:usage -- <files or globs>      e.g. npm run lint:usage -- "app/**/*.tsx"
// Exit 1 when there is a finding. Output, one per line:
//   file:line rule message (fix hint)
//
// Rules
//   colour-literal          hex, rgb()/hsl()/oklch()/color-mix(), CSS named colours, Tailwind palette classes
//   arbitrary-length        px/rem/em in Tailwind arbitrary values, style props and CSS declarations
//   unknown-css-var         var(--x) that is not an --rssb-* token in app/tokens.css, a component
//                           variable from a spec, or declared in the same file (--tw-*,
//                           --radix-* and border-beam's --beam-angle-* / --beam-opacity-* are
//                           accepted: Tailwind, Radix and border-beam define them at runtime)
//   primitive-colour        var(--rssb-<primitive>) such as --rssb-primary-600, or a class naming a
//                           primitive (bg-primary-600): use a semantic token
//   preset-class            an arbitrary value where an RSSB preset class exists:
//                           bg-[color:var(--rssb-bg-surface)] is bg-surface (hint: the class)
//   chrome-class            a docs-chrome class (text-text-muted, text-sm, rounded-docs-sm): not RSSB
//   unknown-class           a spacing, colour, radius, shadow, type or motion class the RSSB preset
//                           does not have (p-6, rounded-2xl, font-bold, shadow-lg): off the scale
//   unknown-prop            a prop that is not in the component's specs/<id>.spec.json (every
//                           component with a spec, imported from @/components/ui/<id>, and every
//                           part in its "parts": DropdownMenuContent, Fieldset ...)
//   unknown-component       a JSX tag imported from a component file that is neither that component
//                           nor one of its parts (TableRowActions, removed from table.tsx)
//   unknown-value           a prop value the spec does not allow (variant, size, type, align ...)
//   button-icon-only-label  <Button iconOnly> without aria-label or aria-labelledby
//   raw-element             a raw element a component replaces (<button> where Button should be
//                           used; each spec's replacesElements). An entry may name an input type:
//                           input[type=text] (that type), input:not([type]) (no type attribute):
//                           a text-like <input> is an Input; <input type="hidden">, checkbox,
//                           radio, file and date are not flagged, nor a type set by an expression
//                           or an <input {...props}> with no type (the spread may set it)
//   icon-unknown-name       <Icon name="x">, leadingIcon="x" or trailingIcon="x" with a name that is not
//                           in specs/icon.spec.json (hint: the alias or the closest name)
//   icon-alias              an old icon name kept as an alias (icon.spec.json aliases): danger (the
//                           warning triangle), warning (the error octagon), status-up (a growth
//                           chart). It still draws, but reads wrong (hint: the status-* name)
//   icon-size               <Icon size> not 16, 20 or 24, or any size on an Icon inside a Button
//                           (the Button sets it)
//   icon-bulk-in-control    <Icon variant="bulk"> (or its alias duotone) inside a control: a Button
//                           (an iconOnly Button's only icon must stay clear at 16 and 20; a labelled
//                           Button draws its leadingIcon in bulk itself), a raw <button>, a form
//                           component's slot (Input, Select, FieldBox start/end/action ...) or a
//                           menu (DropdownMenuItem ...); and <Icon variant="twotone"> inside a
//                           control on any icon but a search glyph (the search trigger is the one
//                           two-tone control icon). Hint: drop variant
//   icon-bold-in-control    <Icon variant="bold"> (or an alias of it: solid, filled, fill) inside a
//                           control as default decoration. Bold in a control only marks a selected
//                           or active state: the variant follows the state (variant={active ?
//                           "bold" : "linear"}, or the bold Icon sits in a state branch such as
//                           {active ? <Icon variant="bold" /> : ...}), or the control carries its
//                           state (aria-current, aria-selected, aria-pressed, aria-checked,
//                           data-state, active, selected, checked, pressed). Hint: drop variant or
//                           tie it to the state
//   icon-label              a meaningful icon-only control without a name: an <Icon> that is the only
//                           content of a link, <button> or Button with no aria-label on it or the control
//   icon-import             icons imported from anywhere but the RSSB Icon (@/components/ui/icon): the
//                           docs chrome (components/icons), lucide, react-icons, heroicons, iconsax,
//                           .svg files and other icon libraries
//   raw-svg                 a hand-written <svg> in product UI (draw icons with <Icon>)
//   hand-gradient           a gradient written by hand: linear-/radial-/conic-gradient() in a class,
//                           style or CSS background, or Tailwind's bg-gradient-to-* (hint: the
//                           gradient token's class, bg-gradient-brand ...; a mask-image fade is not
//                           a colour gradient and is not flagged)
//   side-nav-logo           <SideNavigationHeader> without logo: every side menu starts with the RSSB
//                           logo (logo={<img src="/rssb-logo.svg" alt="" />}), then the product's name
//   on-brand-surface        <Button variant="on-brand"> or "on-brand-ghost" outside a gradient surface:
//                           they are made for one (a PromoCard, a MemberSummary, the brand panel of a
//                           sign-in page, an element with a bg-gradient-* class around it in the same
//                           JSX); on white they vanish or glare (hint: variant="primary" off a gradient)
//
// Classes are read from className attributes and cn()/clsx()/cva()/twMerge() arguments, and checked
// against the RSSB preset (registry/tailwind/rssb-preset.cjs) and the docs config (chrome keys).
//
// Not linted (skipped with the reason printed): the component sources in registry/ (they
// implement the system: raw <button>, calc() on tokens; tests/<id>.test.mjs checks their classes),
// the generated app/tokens.css, and the docs-site chrome (components/docs, components/shell,
// app/globals.css), which is not RSSB product UI and runs on its own measured chrome variables.
// A product's copy of a component (components/ui/<file>) is skipped like registry/ only while it is
// byte-identical to registry/ui/<file>: an edited copy is linted like any product file.
import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { sections as chromeSections } from "./chrome-map.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const ROOT = path.join(DOCS, "..");

export const RULES = [
  "colour-literal",
  "arbitrary-length",
  "unknown-css-var",
  "primitive-colour",
  "preset-class",
  "chrome-class",
  "unknown-class",
  "unknown-prop",
  "unknown-component",
  "unknown-value",
  "button-icon-only-label",
  "raw-element",
  "icon-unknown-name",
  "icon-alias",
  "icon-size",
  "icon-bulk-in-control",
  "icon-bold-in-control",
  "icon-label",
  "icon-import",
  "raw-svg",
  "hand-gradient",
  "side-nav-logo",
  "on-brand-surface",
];

export const EXCLUDED = [
  [/(^|\/)node_modules\//, "dependency"],
  [/(^|\/)\.next[^/]*\//, "build output"],
  [/(^|\/)registry\//, "component source: implements the system (raw <button>, calc() on tokens); checked by check:contrast and test:components"],
  [/(^|\/)app\/tokens\.css$/, "generated token definitions"],
  [/(^|\/)app\/globals\.css$/, "docs-site chrome, not RSSB product UI"],
  [/(^|\/)components\/(docs|shell)\//, "docs-site chrome, not RSSB product UI (its own controls and measured chrome variables)"],
];

// prettier-ignore
const NAMED_COLOURS = new Set("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(" "));
const COLOUR_PROPS = /^(color|background|background-color|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline(-color)?|fill|stroke|box-shadow|text-shadow|text-decoration(-color)?|caret-color|accent-color|column-rule(-color)?|--[\w-]+)$/;
const TW_COLOUR_UTIL = /^(bg|text|border(-[trblxyse])?|ring|ring-offset|outline|fill|stroke|decoration|shadow|accent|caret|from|via|to|divide|placeholder)$/;
const TW_PALETTE = /(?<![\w-])(?:[\w-]+:)*!?(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|fill|stroke|decoration|shadow|accent|caret|from|via|to|divide|placeholder)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)|white|black)(?:\/\d+)?(?![\w-])/g;
const HEX = /(?<![\w&#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;
const COLOUR_FN = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix|color)\(/g;
const GRADIENT_FN = /\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/g;
const GRADIENT_HINT = "a gradient comes only from the tokens: bg-gradient-brand, bg-gradient-brand-deep or bg-gradient-wash (var(--rssb-gradient-*) in CSS; the primary Button draws bg-gradient-action itself), only on the surfaces its usage note names; never a field, table, text or a button drawn by hand";
/** A gradient inside mask-image (a fade mask, as ScrollArea draws) paints no colour: not flagged. */
const inMask = (raw, at) => /mask(?:-image)?\s*:\s*[^;]*$/i.test(raw.slice(Math.max(0, at - 40), at).replace(/_/g, " "));
function checkGradients(add, raw, baseIndex, prop = "") {
  if (/^(?:-webkit-)?mask/i.test(prop)) return;
  for (const m of raw.matchAll(GRADIENT_FN)) if (!inMask(raw, m.index)) add(baseIndex + m.index, "hand-gradient", `hand-written ${m[0].slice(0, -1)}()`, GRADIENT_HINT);
  for (const m of raw.matchAll(/(?<![\w-])(?:[\w-]+:)*bg-gradient-to-[a-z]+/g)) add(baseIndex + m.index, "hand-gradient", `Tailwind gradient class ${m[0]}`, GRADIENT_HINT);
}
const LENGTH = /(?<![\w.-])-?\d*\.?\d+(px|rem|em)\b/g;
const VAR_REF = /var\(\s*(--[\w-]+)/g;
// Style keys whose numbers React writes without a unit.
const UNITLESS = new Set("animationIterationCount aspectRatio borderImageOutset columnCount columns flex flexGrow flexShrink fontWeight gridArea gridColumn gridColumnEnd gridColumnStart gridRow gridRowEnd gridRowStart lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeOpacity strokeMiterlimit".split(" "));
const SKIP_HEX_ATTRS = /^(href|to|id|htmlFor|src|key|name|aria-[\w-]+|data-testid)$/;
// The RSSB Icon module (product copy or the registry source), and icon sources that are not it.
const ICON_MODULE = /(^|\/)(ui|registry\/ui)\/icon$/;
const ICON_LIBRARY = /^(lucide|lucide-react|lucide-vue-next|react-icons(\/.*)?|heroicons|@heroicons\/.+|iconsax-react|iconsax-.+|vuesax.*|@phosphor-icons\/.+|phosphor-react|@tabler\/icons(-react)?|@radix-ui\/react-icons|@mui\/icons-material(\/.*)?|react-feather|feather-icons|@fortawesome\/.+|@iconify\/.+|@iconify-icon\/.+|react-bootstrap-icons|@ant-design\/icons|ionicons|@expo\/vector-icons)$/;
const DOCS_CHROME_ICONS = /(^|\/)components\/icons$/;

// Names agents often guess, mapped to the RSSB token for the same role.
const TOKEN_GUESSES = {
  "text-default": "text-primary", "text-body": "text-primary", "text-base": "text-primary", "text-heading": "text-primary",
  "text-subtle": "text-muted", "text-placeholder": "text-muted", "text-danger": "text-error",
  "bg-default": "bg-page", "bg-base": "bg-page", "bg-background": "bg-page", "bg-card": "bg-surface", "bg-elevated": "bg-raised",
  "bg-hover": "bg-subtle", "border-subtle": "border-default", "border-input": "border-strong", "border-danger": "border-error",
  "radius-default": "radius-md", "radius-card": "radius-lg",
};

// ---- Context: tokens.css + specs ----------------------------------------------------------
let ctxCache = null;
export function loadContext() {
  if (ctxCache) return ctxCache;
  const css = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const tokens = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
  const colour = new Map(tokens.color.tokens.map((t) => [t.name, t]));
  const isSemantic = (n) => /^(text|bg|border|icon)-/.test(n);
  const resolve = (n, theme) => {
    const v = colour.get(n).value[theme];
    const m = /^\{(.+)\}$/.exec(v);
    return m ? resolve(m[1], theme) : v.toLowerCase();
  };
  const primitives = new Set(tokens.color.tokens.filter((t) => !isSemantic(t.name)).map((t) => t.name));
  // primitive -> semantic tokens that point at it (either theme); hex -> primitive.
  const semanticFor = new Map();
  for (const t of tokens.color.tokens.filter((t) => isSemantic(t.name))) {
    for (const theme of ["light", "dark"]) {
      const m = /^\{(.+)\}$/.exec(t.value[theme]);
      if (m) semanticFor.set(m[1], [...new Set([...(semanticFor.get(m[1]) ?? []), t.name])]);
    }
  }
  const ORDER = ["bg-", "text-", "border-", "icon-"];
  const rank = (n) => ORDER.findIndex((o) => n.startsWith(o));
  for (const [k, list] of semanticFor) semanticFor.set(k, list.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)));
  const hexToPrimitive = new Map([...primitives].map((p) => [resolve(p, "light"), p]));
  const lengthTokens = { space: new Map(), radius: new Map() };
  for (const t of tokens.spacing.tokens) if (t.name.startsWith("space-")) lengthTokens.space.set(t.value, t.name);
  for (const t of tokens.radius.tokens) if (t.name.startsWith("radius-")) lengthTokens.radius.set(t.value, t.name);
  const specs = new Map();
  const specDir = path.join(ROOT, "specs");
  for (const f of existsSync(specDir) ? globSync("*.spec.json", { cwd: specDir }) : []) {
    const s = JSON.parse(readFileSync(path.join(specDir, f), "utf8"));
    specs.set(s.name, s);
  }
  const componentVars = new Set([...specs.values()].flatMap((s) => s.cssVariables?.names ?? []));
  // Class lists: everything the RSSB preset generates, and what only the docs config adds (chrome).
  const req = createRequire(path.join(DOCS, "package.json"));
  const { createContext } = req("tailwindcss/lib/lib/setupContextUtils");
  const resolveConfig = req("tailwindcss/resolveConfig");
  const preset = req(path.join(DOCS, "registry", "tailwind", "rssb-preset.cjs"));
  const presetClasses = new Set(createContext(resolveConfig({ presets: [preset], content: [] })).getClassList());
  const chromeClasses = new Set();
  // Tailwind's own defaults (p-6, text-sm, font-bold): reported as off the RSSB scale, not as chrome.
  const tailwindDefaults = new Set(createContext(resolveConfig({ content: [] })).getClassList());
  try {
    const docsConfig = req("tailwindcss/loadConfig")(path.join(DOCS, "tailwind.config.ts"));
    for (const c of createContext(resolveConfig(docsConfig)).getClassList()) if (!presetClasses.has(c)) chromeClasses.add(c);
  } catch {
    /* outside the docs project: no chrome list */
  }
  const iconSpec = specs.get("Icon");
  const icon = iconSpec
    ? { names: new Set(iconSpec.names), list: iconSpec.names, aliases: iconSpec.nameAliases ?? {}, oldNames: new Map((iconSpec.aliases ?? []).map((a) => [a.alias, a.use])), statusNames: new Map((iconSpec.statusNames ?? []).map((x) => [x.name, x.means])), sizes: iconSpec.sizes.map((x) => x.name), variants: iconSpec.props.find((p) => p.name === "variant")?.values ?? [], variantAliases: iconSpec.valueAliases?.variant ?? {} }
    : { names: new Set(), list: [], aliases: {}, oldNames: new Map(), statusNames: new Map(), sizes: [] };
  // Chrome colour variable -> the RSSB token it aliases (--color-text-muted -> text-muted), for hints.
  const chromeAlias = new Map();
  for (const sec of chromeSections) for (const [k, val] of Object.entries(sec.light)) {
    const m = /^\{([\w-]+)\}$/.exec(val);
    if (m && !(sec.dark && k in sec.dark)) chromeAlias.set(k, m[1]);
  }
  ctxCache = { defined, primitives, semanticFor, hexToPrimitive, lengthTokens, specs, componentVars, icon, presetClasses, chromeClasses, tailwindDefaults, chromeAlias, presetList: [...presetClasses], rssbNames: [...defined].filter((d) => d.startsWith("--rssb-")) };
  return ctxCache;
}

// ---- Helpers ----------------------------------------------------------------------------------
const lineAt = (text, index) => {
  let n = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
};
/** Remove var(...) calls (with nested parentheses) so a fallback-free token reference is not read as a literal. */
function stripVars(s) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith("var(", i)) {
      let depth = 0;
      for (; i < s.length; i++) {
        if (s[i] === "(") depth++;
        if (s[i] === ")" && --depth === 0) break;
      }
      continue;
    }
    out += s[i];
  }
  return out;
}
function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const closest = (name, list) => list.map((c) => [c, levenshtein(name, c)]).sort((x, y) => x[1] - y[1])[0]?.[0];

function iconHint(ctx, name) {
  const alias = ctx.icon.aliases[name];
  if (alias) return `use "${alias}"`;
  const c = closest(name, ctx.icon.list);
  return `${c ? `closest name: "${c}". ` : ""}Names are in specs/icon.spec.json; if none fits, report the missing icon`;
}

function hexHint(ctx, hex) {
  const lower = hex.toLowerCase();
  const full = lower.length === 4 ? "#" + [...lower.slice(1)].map((c) => c + c).join("") : lower;
  const prim = ctx.hexToPrimitive.get(full);
  const sem = prim && ctx.semanticFor.get(prim);
  if (sem) return `this is ${prim}; use a semantic token: the class ${sem.slice(0, 3).map(classOfToken).join(", ")} (var(--rssb-${sem[0]}) in CSS)`;
  return "use a semantic colour class such as text-primary, bg-surface, border-default (var(--rssb-<token>) in CSS)";
}
/** The preset class for a colour token (bg-surface -> bg-surface, icon-default -> text-icon-default). */
const classOfToken = (t) => (t.startsWith("icon-") ? `text-${t}` : t);
/** Hint for a raw length; `where` is the Tailwind utility or CSS property, so radius values map to radius tokens. */
function lengthHint(ctx, value, where = "") {
  const isRadius = /radius|rounded/.test(where);
  const tok = (isRadius ? ctx.lengthTokens.radius : ctx.lengthTokens.space).get(value);
  const isUtil = /^-?[a-z]+(-[a-z]+)*$/.test(where) && !where.includes("-radius") && ctx.presetList.some((c) => c.startsWith(`${where}-`));
  if (tok && isUtil) {
    const key = isRadius ? tok.replace(/^radius-/, "") : tok.replace(/^space-/, "");
    return `${value} is ${tok}: use ${where}-${key}`;
  }
  if (tok) return `${value} is var(--rssb-${tok})`;
  return isRadius ? "use rounded-sm|md|lg|xl|full" : `off the spacing scale: use a step of ${ctx.lengthTokens.space.size ? [...ctx.lengthTokens.space.values()].map((t) => t.replace("space-", "")).join(", ") : "the scale"} px (p-16 is 16px), or report the gap`;
}

// ---- Checks shared by TSX strings and CSS declarations ----------------------------------------------
function checkVars(ctx, add, raw, baseIndex, localVars) {
  for (const m of raw.matchAll(VAR_REF)) {
    const name = m[1];
    const at = baseIndex + m.index;
    if (raw[m.index + m[0].length] === "$") continue; // built in a template literal: var(--rssb-${name})
    if (name.startsWith("--rssb-")) {
      const short = name.slice(7);
      if (!ctx.defined.has(name)) {
        const guess = TOKEN_GUESSES[short];
        if (guess) {
          add(at, "unknown-css-var", `${name} is not an RSSB token`, `use --rssb-${guess}`);
          continue;
        }
        const family = ctx.rssbNames.filter((n) => n.startsWith(`--rssb-${short.split("-")[0]}-`));
        const c = closest(name, family.length ? family : ctx.rssbNames);
        add(at, "unknown-css-var", `${name} is not an RSSB token`, c ? `did you mean ${c}? Otherwise report the missing token` : "report the missing token");
      } else if (ctx.primitives.has(short)) {
        const sem = ctx.semanticFor.get(short);
        add(at, "primitive-colour", `${name} is a primitive colour; product UI uses semantic tokens`, sem ? `use ${sem.slice(0, 4).map((s) => "--rssb-" + s).join(", ")} for the role you need` : "use a semantic text-/bg-/border-/icon- token, or report the missing role");
      }
      continue;
    }
    // --tw-* (Tailwind) and --radix-* (Radix, e.g. --radix-dropdown-menu-trigger-width) are set at
    // runtime by the libraries the components are built on; so are border-beam's per-instance
    // --beam-angle-<id> and --beam-opacity-<id> (the Guide's beam).
    if (ctx.componentVars.has(name) || localVars.has(name) || name.startsWith("--tw-") || name.startsWith("--radix-") || /^--beam-(angle|opacity)-/.test(name)) continue;
    if (ctx.defined.has(name)) add(at, "unknown-css-var", `${name} is a docs-chrome variable, not an RSSB token`, "use the --rssb-* token for the role");
    else add(at, "unknown-css-var", `${name} is not defined in tokens.css`, "use an --rssb-* token, or report the missing token");
  }
}

function checkColourAndClasses(ctx, add, raw, baseIndex, { skipHex = false } = {}) {
  checkGradients(add, raw, baseIndex);
  if (!skipHex) for (const m of raw.matchAll(HEX)) add(baseIndex + m.index, "colour-literal", `colour literal ${m[0]}`, hexHint(ctx, m[0]));
  for (const m of raw.matchAll(COLOUR_FN)) add(baseIndex + m.index, "colour-literal", `colour function ${m[1]}()`, "use a semantic colour token: var(--rssb-text-*), var(--rssb-bg-*), var(--rssb-border-*)");
  for (const m of raw.matchAll(TW_PALETTE)) add(baseIndex + m.index, "colour-literal", `Tailwind palette class ${m[0]}`, "palette classes are colour literals; use a semantic class such as bg-surface, text-primary, border-default");
  // Tailwind arbitrary values: utility-[value]
  for (const m of raw.matchAll(/([a-z][a-z0-9-]*?)-\[([^\]\s"'`]+)\]/g)) {
    const [whole, util, value] = m;
    const at = baseIndex + m.index;
    const v = value.replace(/_/g, " ");
    const lengths = [...stripVars(v).matchAll(LENGTH)];
    if (lengths.length) add(at, "arbitrary-length", `arbitrary length in ${whole}`, lengthHint(ctx, lengths[0][0], util));
    const bare = v.replace(/^color:/, "").trim().toLowerCase();
    if (TW_COLOUR_UTIL.test(util) && NAMED_COLOURS.has(bare)) add(at, "colour-literal", `named colour in ${whole}`, "use a semantic colour class, e.g. text-primary");
  }
  // Tailwind arbitrary properties: [prop:value]
  for (const m of raw.matchAll(/(?<![\w\]-])\[([a-z-]+):([^\]\s"'`]+)\]/g)) {
    const v = m[2].replace(/_/g, " ");
    const at = baseIndex + m.index;
    if (COLOUR_PROPS.test(m[1]) && NAMED_COLOURS.has(v.trim().toLowerCase())) add(at, "colour-literal", `named colour in ${m[0]}`, "use a semantic colour token");
    const lengths = [...stripVars(v).matchAll(LENGTH)];
    if (lengths.length) add(at, "arbitrary-length", `arbitrary length in ${m[0]}`, lengthHint(ctx, lengths[0][0], m[1]));
  }
}

// ---- Classes (className and cn()/clsx()/cva() strings) ------------------------------------------------
// Utilities whose values come from tokens: a key the preset lacks is off the RSSB scale.
const GOVERNED = /^(bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|outline-offset|divide(?:-[xy])?|fill|stroke|placeholder|p[trblxyse]?|m[trblxyse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|w|h|size|min-w|min-h|max-w|max-h|rounded(?:-[trblse]{1,2})?|shadow|font|leading|tracking|duration|ease|delay|translate-[xy]|basis|scroll-[mp][trblxyse]?)-(.+)$/;
const COLOUR_FAMILY = /^(bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|divide(?:-[xy])?|fill|stroke|placeholder|decoration|accent|caret|from|via|to|shadow)$/;
const SPACING_FAMILY = /^(p[trblxyse]?|m[trblxyse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end|w|h|size|min-w|min-h|max-w|max-h|translate-[xy]|basis|scroll-[mp][trblxyse]?)$/;
const CLASS_CALLS = new Set(["cn", "clsx", "classNames", "cx", "cva", "twMerge", "twJoin"]);

/** "md:hover:!-mt-4" -> { variants: ["md", "hover"], util: "-mt-4" } (colons inside [...] are kept). */
function splitClass(token) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of token) {
    if (ch === "[") depth++;
    if (ch === "]") depth--;
    if (ch === ":" && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  return { variants: parts, util: cur.replace(/^!/, "") };
}

/** The preset class an arbitrary var(--rssb-X) value stands for, or null. */
export function presetClassFor(ctx, util, token) {
  if (/^outline/.test(util) && /^(focus-ring-(width|offset)|border-focus)$/.test(token)) return "focus-visible:focus-ring";
  if (/^border(-[trblxyse])?$/.test(util) && token === "border-width") return util;
  const type = /^type-(.+)-(size|line-height|weight)$/.exec(token);
  if (type) return ["text", "leading", "font"].includes(util) && ctx.presetClasses.has(`text-${type[1]}`) ? `text-${type[1]}` : null;
  const keys = [token, token.replace(/^(bg|text|border)-/, ""), token.replace(/^space-/, ""), token.replace(/^radius-/, ""), token.replace(/^shadow-/, ""), token.replace(/^(duration|ease)-/, ""), token.replace(/^font-/, "")];
  for (const k of keys) if (ctx.presetClasses.has(`${util}-${k}`)) return `${util}-${k}`;
  return null;
}

function unknownHint(ctx, family, cls) {
  if (SPACING_FAMILY.test(family)) return `not on the RSSB spacing scale. Spacing classes are in px: ${family}-${[...ctx.lengthTokens.space.values()].map((t) => t.replace("space-", "")).join("|")} (p-16 is 16px); otherwise report the gap`;
  if (family === "font") return "weights come with the text style: use one text-<style> class, e.g. text-content-bold";
  if (family === "leading" || family === "tracking") return "line height comes with the text style: use one text-<style> class, e.g. text-content-regular";
  if (family === "text" && /^text-(xs|sm|base|lg|md|[2-9]?xl)$/.test(cls)) return "sizes come as text styles: use one text-<style> class, e.g. text-content-regular, text-caption-regular";
  if (/^rounded/.test(family)) return "use rounded-sm|md|lg|xl|full";
  if (family === "shadow") return "use shadow-subtle|float|focus-ring";
  const c = closest(cls, ctx.presetList.filter((x) => x.startsWith(`${family}-`)));
  return `${c ? `closest RSSB class: ${c}. ` : ""}Classes are in docs/registry/tailwind/rssb-classes.json; if none fits, report the gap`;
}

function checkClasses(ctx, add, raw, baseIndex) {
  for (const m of raw.matchAll(/[^\s"'`{}]+/g)) {
    const token = m[0];
    if (token.includes("${") || token.startsWith("//") || /^[^a-z!\[-]/i.test(token)) continue;
    const at = baseIndex + m.index;
    const { util } = splitClass(token);
    if (!util || util.startsWith("[")) continue; // arbitrary property: checked elsewhere
    const u = util.startsWith("-") ? util.slice(1) : util;
    const arb = /^([a-z][a-z0-9-]*?)-\[(?:[a-z-]+:)?var\(--rssb-([\w-]+)\)\]$/.exec(u);
    if (arb) {
      const cls = presetClassFor(ctx, arb[1], arb[2]);
      if (cls) add(at, "preset-class", `${util} is an arbitrary value for a token that has a class`, `use ${cls}`);
      continue;
    }
    if (u.includes("[")) continue;
    const bare = u.replace(/\/[\w.]+$/, ""); // opacity modifier
    if (ctx.presetClasses.has(u) || ctx.presetClasses.has(bare) || ctx.presetClasses.has(util)) continue;
    if ((ctx.chromeClasses.has(u) || ctx.chromeClasses.has(bare)) && !ctx.tailwindDefaults.has(bare)) {
      const cm = /^([a-z]+(?:-[trblxyse])?)-(.+)$/.exec(bare);
      const token = cm && ctx.chromeAlias.get(`--color-${cm[2]}`);
      const cls = token && presetClassFor(ctx, cm[1], token);
      add(at, "chrome-class", `${util} is a docs-chrome class, not an RSSB class`, cls ? `use ${cls}` : "use the RSSB class for the role (DESIGN.md, rssb-classes.json)");
      continue;
    }
    const g = GOVERNED.exec(bare);
    if (!g) continue;
    const [, family, key] = g;
    if (COLOUR_FAMILY.test(family) && TW_PALETTE.test(` ${bare} `)) {
      TW_PALETTE.lastIndex = 0;
      continue; // colour-literal reports it
    }
    TW_PALETTE.lastIndex = 0;
    if (COLOUR_FAMILY.test(family) && ctx.primitives.has(key)) {
      const sem = ctx.semanticFor.get(key);
      add(at, "primitive-colour", `${util} names the primitive ${key}; product UI uses semantic classes`, sem ? `use ${sem.slice(0, 4).map(classOfToken).join(", ")} for the role you need` : "use a semantic class, or report the missing role");
      continue;
    }
    add(at, "unknown-class", `${util} is not an RSSB class`, unknownHint(ctx, family, bare));
  }
}

/** Is this string literal a class list: className="...", or an argument of cn()/clsx()/cva()? */
function inClassContext(node, sf) {
  let n = node;
  for (let i = 0; i < 12 && n.parent; i++) {
    const p = n.parent;
    if (ts.isJsxAttribute(p)) return ["className", "class"].includes(p.name.getText(sf));
    if (ts.isCallExpression(p)) return n !== p.expression && CLASS_CALLS.has(p.expression.getText(sf));
    if (ts.isVariableDeclaration(p)) return /class(Name|es)?$/i.test(p.name.getText(sf));
    if (ts.isPropertyAssignment(p) && p.initializer === n && /class(Name|es)?$/i.test(p.name.getText(sf))) return true;
    if (!(ts.isConditionalExpression(p) || ts.isBinaryExpression(p) || ts.isParenthesizedExpression(p) || ts.isArrayLiteralExpression(p) || ts.isPropertyAssignment(p) || ts.isObjectLiteralExpression(p) || ts.isTemplateExpression(p) || ts.isTemplateSpan(p) || ts.isJsxExpression(p) || ts.isAsExpression(p))) return false;
    n = p;
  }
  return false;
}

// ---- CSS ----------------------------------------------------------------------------------------
function lintCss(ctx, text, add) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  const decls = [...clean.matchAll(/(^|[;{}])(\s*)(--[\w-]+|[a-zA-Z][\w-]*)\s*:\s*([^;{}]*)(?=[;}])/g)];
  const localVars = new Set(decls.filter((d) => d[3].startsWith("--")).map((d) => d[3]));
  for (const d of decls) {
    const prop = d[3].toLowerCase();
    const value = d[4];
    const valueIndex = d.index + d[0].length - value.length;
    checkVars(ctx, add, value, valueIndex, localVars);
    checkGradients(add, value, valueIndex, prop);
    for (const m of value.matchAll(HEX)) add(valueIndex + m.index, "colour-literal", `colour literal ${m[0]} in ${prop}`, hexHint(ctx, m[0]));
    for (const m of value.matchAll(COLOUR_FN)) add(valueIndex + m.index, "colour-literal", `colour function ${m[1]}() in ${prop}`, "use a semantic colour token");
    if (COLOUR_PROPS.test(prop)) {
      for (const w of value.matchAll(/(?<![\w-])[a-zA-Z]+(?![\w-(])/g)) {
        if (NAMED_COLOURS.has(w[0].toLowerCase())) add(valueIndex + w.index, "colour-literal", `named colour ${w[0]} in ${prop}`, "use a semantic colour token, e.g. var(--rssb-text-primary)");
      }
    }
    const lengths = [...stripVars(value).matchAll(LENGTH)];
    if (lengths.length) add(valueIndex, "arbitrary-length", `${lengths[0][0]} in ${prop}`, lengthHint(ctx, lengths[0][0], prop));
  }
}

// ---- TSX / JSX ------------------------------------------------------------------------------------
function lintScript(ctx, text, file, add) {
  const kind = /\.tsx$/.test(file) ? ts.ScriptKind.TSX : /\.jsx$/.test(file) ? ts.ScriptKind.JSX : /\.ts$/.test(file) ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  // Which local names are RSSB components (imported from @/components/ui/<id> or registry/ui/<id>)?
  // A Button counts by default (examples often leave the import out); one imported from another
  // library does not. Which is the RSSB Icon? Flag icons imported from anywhere else.
  let buttonName = "Button";
  let iconName = null;
  const componentTags = new Map(); // local tag -> spec
  const unknownTags = new Map(); // local tag -> { imported, sp }: imported from a component file, not one of its parts
  const specById = new Map([...ctx.specs.values()].map((sp) => [sp.id, sp]));
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st)) continue;
    const from = st.moduleSpecifier.text;
    if (ICON_LIBRARY.test(from) || DOCS_CHROME_ICONS.test(from) || /\.svg(\?.*)?$/.test(from)) {
      const what = DOCS_CHROME_ICONS.test(from) ? "the docs-site chrome icons" : /\.svg/.test(from) ? "an SVG file" : "another icon library";
      add(st.getStart(sf), "icon-import", `icon imported from "${from}" (${what})`, 'use <Icon name="..." /> from "@/components/ui/icon"; names are in specs/icon.spec.json');
    }
    if (!st.importClause?.namedBindings || !ts.isNamedImports(st.importClause.namedBindings)) continue;
    for (const el of st.importClause.namedBindings.elements) {
      const imported = (el.propertyName ?? el.name).text;
      if (imported === "Button") buttonName = /(^|\/)(ui|registry\/ui)\/button$/.test(from) ? el.name.text : null;
      if (imported === "Icon" && ICON_MODULE.test(from)) iconName = el.name.text;
      const ui = /(?:^|\/)(?:ui|registry\/ui)\/([\w-]+)$/.exec(from);
      const sp = ui && specById.get(ui[1]);
      if (sp && sp.name === imported && sp.id !== "icon") componentTags.set(el.name.text, sp);
      // A part of a multi-part component (DropdownMenuContent, Fieldset): checked against its own props.
      const part = sp && (sp.parts ?? []).find((pt) => pt.name === imported);
      if (part) componentTags.set(el.name.text, partSpec(sp, part));
      // A capitalised name that is neither the component, one of its parts nor its text provider
      // (TableRowActions after it was removed): flagged where it is drawn as a JSX tag.
      else if (sp && sp.name !== imported && /^[A-Z]/.test(imported) && imported !== sp.words?.provider) unknownTags.set(el.name.text, { imported, sp });
    }
  }

  // Custom properties this file declares in style objects count as defined.
  const localVars = new Set([...text.matchAll(/["'](--[\w-]+)["']\s*:/g)].map((m) => m[1]));

  const attrName = (a) => (ts.isJsxNamespacedName(a.name) ? `${a.name.namespace.text}:${a.name.name.text}` : a.name.text);
  const literalOf = (init) => {
    if (!init) return { present: true, value: true };
    if (ts.isStringLiteral(init)) return { value: init.text };
    if (ts.isJsxExpression(init) && init.expression) {
      const e = init.expression;
      if (ts.isStringLiteralLike(e)) return { value: e.text };
      if (e.kind === ts.SyntaxKind.TrueKeyword) return { value: true };
      if (e.kind === ts.SyntaxKind.FalseKeyword) return { value: false };
      if (ts.isNumericLiteral(e)) return { value: Number(e.text) };
      if (ts.isJsxElement(e) || ts.isJsxSelfClosingElement(e) || ts.isJsxFragment(e)) return { element: true };
    }
    return { dynamic: true };
  };
  const tagOf = (el) => (ts.isJsxElement(el) ? el.openingElement : el).tagName.getText(sf);
  const attrsOf = (el) => (ts.isJsxElement(el) ? el.openingElement : el).attributes.properties;
  const hasAttr = (el, names) => attrsOf(el).some((a) => ts.isJsxSpreadAttribute(a) || names.includes(attrName(a)));
  const LABELS = ["aria-label", "aria-labelledby", "title"];
  /** Attributes that state a control's selected or active state (a bold Icon may mark it). */
  const STATE_ATTRS = ["aria-current", "aria-selected", "aria-pressed", "aria-checked", "aria-expanded", "data-state", "data-active", "data-selected", "active", "selected", "checked", "pressed", "isActive", "current"];

  function checkIconName(at, value, where) {
    const use = ctx.icon.oldNames.get(value);
    if (use) {
      const means = ctx.icon.statusNames.get(use);
      add(at, "icon-alias", `"${value}" is an old Iconsax name kept as an alias (${where}): it draws ${use}${means ? ` (${means.replace(/\.$/, "").toLowerCase()})` : ""}`, `write "${use}"${means ? "; status icons: " + [...ctx.icon.statusNames.keys()].join(", ") : ""}`);
      return;
    }
    if (!ctx.icon.names.size || ctx.icon.names.has(value)) return;
    add(at, "icon-unknown-name", `"${value}" is not an RSSB icon name (${where})`, iconHint(ctx, value));
  }
  /** Every string an icon-name expression can produce: "x", cond ? "a" : "b", (a ?? "b"). */
  function nameStrings(expr) {
    if (!expr) return [];
    if (ts.isJsxExpression(expr)) return nameStrings(expr.expression);
    if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) return [[expr, expr.text]];
    if (ts.isParenthesizedExpression(expr) || ts.isAsExpression(expr)) return nameStrings(expr.expression);
    if (ts.isConditionalExpression(expr)) return [...nameStrings(expr.whenTrue), ...nameStrings(expr.whenFalse)];
    if (ts.isBinaryExpression(expr) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(expr.operatorToken.kind)) return [...nameStrings(expr.left), ...nameStrings(expr.right)];
    return [];
  }

  /** <Icon>: name, size, and a name for an icon that is a control's only content. */
  function checkIcon(node) {
    const props = new Map();
    for (const a of node.attributes.properties) if (ts.isJsxAttribute(a)) props.set(attrName(a), a);
    const hasSpread = node.attributes.properties.some(ts.isJsxSpreadAttribute);
    const at = node.getStart(sf);
    const name = props.get("name");
    if (!name && !hasSpread) add(at, "icon-unknown-name", "Icon has no name", 'add name="..." from specs/icon.spec.json');
    if (name) {
      const lit = literalOf(name.initializer);
      if (typeof lit.value === "string") checkIconName(name.getStart(sf), lit.value, "Icon name");
      else for (const [n, text] of nameStrings(name.initializer)) checkIconName(n.getStart(sf), text, "Icon name");
    }
    // Inside a Button the button sizes the icon.
    let inButton = false;
    for (let p = node.parent, depth = 0; p && depth < 6; p = p.parent, depth++) {
      if ((ts.isJsxElement(p) || ts.isJsxSelfClosingElement(p)) && buttonName && tagOf(p) === buttonName) inButton = true;
    }
    const size = props.get("size");
    if (size) {
      const lit = literalOf(size.initializer);
      if (inButton) add(size.getStart(sf), "icon-size", "size on an Icon inside a Button", "remove size: the Button draws its icons at 16 (sm) or 20 (md, lg)");
      else if (!lit.dynamic && !ctx.icon.sizes.includes(lit.value)) {
        const hint = typeof lit.value === "string" && ctx.icon.sizes.includes(Number(lit.value)) ? `write a number: size={${lit.value}}` : `allowed: ${ctx.icon.sizes.join(" | ")} (default 20)`;
        add(size.getStart(sf), "icon-size", `Icon size ${JSON.stringify(lit.value)} is not an icon size`, hint);
      }
    }
    // Variant: one of the spec's styles (an alias such as twotone names bulk); bulk never inside a
    // control (controls keep linear).
    const variant = props.get("variant");
    if (variant) {
      const lit = literalOf(variant.initializer);
      const values = typeof lit.value === "string" ? [[variant, lit.value]] : nameStrings(variant.initializer);
      for (const [n, v] of values) {
        const alias = ctx.icon.variantAliases[v];
        if (ctx.icon.variants.length && !ctx.icon.variants.includes(v)) add(n.getStart(sf), "unknown-value", `variant="${v}" is not an Icon variant`, alias ? `use variant="${alias}"${alias === "linear" ? " (or leave variant out)" : ""}` : `allowed: ${ctx.icon.variants.join(" | ")} (default linear)`);
      }
      const control = values.some(([, v]) => (ctx.icon.variantAliases[v] ?? v) === "bulk") && controlAround(node);
      if (control) add(variant.getStart(sf), "icon-bulk-in-control", `bulk Icon inside ${control}`, "remove variant: the only icon of a control, and the marks inside fields and menus, are linear (clear at 16 and 20); a labelled Button takes leadingIcon and draws it in bulk itself");
      // Two-tone: the search trigger's glyph only.
      const nameLit = props.get("name") ? literalOf(props.get("name").initializer) : { value: null };
      const searchGlyph = typeof nameLit.value === "string" && /^search/.test(nameLit.value);
      const twoToneCtl = !searchGlyph && values.some(([, v]) => (ctx.icon.variantAliases[v] ?? v) === "twotone") && controlAround(node);
      if (twoToneCtl) add(variant.getStart(sf), "icon-bulk-in-control", `two-tone Icon inside ${twoToneCtl}`, "remove variant: inside a control only the search glyph is two-tone (search-normal); everything else is linear");
      // Bold in a control: only as the selected or active state, never as its resting look.
      if (values.some(([, v]) => (ctx.icon.variantAliases[v] ?? v) === "bold") && !stateDriven(variant, node)) {
        const ctl = controlNode(node);
        if (ctl && !hasAttr(ctl.node, STATE_ATTRS)) add(variant.getStart(sf), "icon-bold-in-control", `bold (solid) Icon inside ${ctl.label} as default decoration`, 'bold in a control marks a selected or active state only: tie it to the state (variant={active ? "bold" : "linear"} with aria-current, aria-selected or aria-pressed on the control), or remove variant (linear)');
      }
    }
    // The only content of a control: the control (or the icon) needs a name.
    if (props.has("aria-label") || hasSpread) return;
    const parent = node.parent;
    if (!ts.isJsxElement(parent)) return;
    const kids = parent.children.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces));
    if (kids.length !== 1) return;
    const ptag = tagOf(parent);
    const isControl = ptag === "a" || ptag === "button" || ptag === buttonName || /Link$/.test(ptag);
    if (!isControl) return;
    for (let p = parent, depth = 0; p && depth < 4; p = p.parent) {
      if (ts.isJsxElement(p) || ts.isJsxSelfClosingElement(p)) {
        if (hasAttr(p, LABELS)) return;
        if (buttonName && tagOf(p) === buttonName && hasAttr(p, ["iconOnly"])) return; // button-icon-only-label covers it
        depth++;
      }
    }
    add(at, "icon-label", `<${ptag}> holds only an Icon and has no accessible name`, ptag === buttonName ? 'use <Button iconOnly aria-label="Search members">' : 'add aria-label naming the action to the control, e.g. aria-label="Open notifications"');
  }

  /**
   * The control an element sits in (its children or a slot prop such as FieldBox start={...}), as
   * "<Button>", or null: a Button, a raw <button>, a form component (spec group forms), a Button-like
   * action (group actions) or a menu (dropdown-menu). A link or a card is not a control here.
   */
  function controlAround(node) {
    return controlNode(node)?.label ?? null;
  }
  /** The control element around a node and its label ("<Button>"), or null (see controlAround). */
  function controlNode(node) {
    for (let p = node.parent, depth = 0; p && depth < 12; p = p.parent) {
      if (ts.isFunctionLike(p)) return null;
      if (!ts.isJsxElement(p) && !ts.isJsxSelfClosingElement(p)) continue;
      depth++;
      const tag = tagOf(p);
      const el = ts.isJsxElement(p) ? p.openingElement : p;
      if (tag === "button" || (buttonName && tag === buttonName)) return { node: el, label: `<${tag}>` };
      const sp = componentTags.get(tag);
      const group = sp && specById.get(sp.id)?.group;
      if (sp && (group === "actions" || group === "forms" || sp.id === "dropdown-menu")) return { node: el, label: `<${tag}>` };
    }
    return null;
  }
  /**
   * A bold Icon that follows a state: its variant is a condition (variant={active ? "bold" : "linear"})
   * or the Icon itself sits in a conditional branch ({active ? <Icon variant="bold" /> : ...},
   * {active && <Icon variant="bold" />}) inside its control.
   */
  function stateDriven(variant, node) {
    const init = variant.initializer && ts.isJsxExpression(variant.initializer) ? variant.initializer.expression : null;
    let e = init;
    while (e && (ts.isParenthesizedExpression(e) || ts.isAsExpression(e))) e = e.expression;
    if (e && ts.isConditionalExpression(e)) return true;
    for (let p = node.parent, depth = 0; p && depth < 6; p = p.parent, depth++) {
      if (ts.isJsxElement(p) && p.openingElement !== node) break;
      if (ts.isConditionalExpression(p) || (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)) return true;
    }
    return false;
  }

  /** A part as a spec checkComponent can read: its props, and the element attributes it accepts. */
  function partSpec(sp, part) {
    const set = part.htmlAttributes ? (sp.htmlAttributeSets?.[part.htmlAttributes.from] ?? []).filter((a) => !part.htmlAttributes.omit.includes(a)) : [];
    return { name: part.name, id: sp.id, element: part.htmlAttributes?.element ?? null, props: part.props, htmlAttributes: set, propAliases: {}, valueAliases: {}, part: true };
  }

  /** Any RSSB component: props and values from its spec.json (own props, inherited attributes, aliases). */
  function checkComponent(node, spec) {
    const attrs = node.attributes.properties;
    const hasSpread = attrs.some(ts.isJsxSpreadAttribute);
    const props = new Map();
    for (const a of attrs) if (ts.isJsxAttribute(a)) props.set(attrName(a), a);
    const known = new Set([...spec.props.map((p) => p.name), ...(spec.htmlAttributes ?? []), "key", "ref"]);
    const own = spec.props.filter((p) => p.source === "own").map((p) => p.name).join(", ");
    const tag = spec.name;
    for (const [name, a] of props) {
      const at = a.getStart(sf);
      const p = spec.props.find((q) => q.name === name);
      if (p?.valuesFrom === "icon.spec.json#/names") {
        const lit = literalOf(a.initializer);
        if (lit.element) add(at, "unknown-value", `${name} takes an RSSB icon name, not an element`, `write ${name}="add" (names in specs/icon.spec.json); the ${tag} sizes it`);
        else if (typeof lit.value === "string") checkIconName(at, lit.value, name);
      }
      if (spec.propAliases?.[name]) add(at, "unknown-prop", `${tag} has no prop "${name}"`, `use ${spec.propAliases[name]}`);
      else if (!known.has(name) && !/^data-[\w-]+$/.test(name)) {
        const accepts = spec.part && !spec.element ? (own ? `${tag} props: ${own} (no element attributes)` : `${tag} takes no props`) : `${tag} props: ${own || "none of its own"}, plus <${spec.element ?? "element"}> attributes`;
        add(at, "unknown-prop", `${tag} has no prop "${name}"`, accepts);
      }
      if (p?.values) {
        const lit = literalOf(a.initializer);
        if (!lit.dynamic && !p.values.includes(lit.value)) {
          const alias = spec.valueAliases?.[name]?.[lit.value];
          add(at, "unknown-value", `${name}="${lit.value}" is not a ${tag} ${name}`, alias ? `use ${alias}` : `allowed: ${p.values.join(" | ")}`);
        }
      }
    }
    if (tag === "SideNavigationHeader" && !hasSpread && !props.has("logo")) {
      add(node.getStart(sf), "side-nav-logo", "SideNavigationHeader has no logo: every side menu starts with the RSSB logo", 'add logo={<img src="/rssb-logo.svg" alt="" />}');
    }
    // on-brand Buttons: only on a gradient surface (a component that is one, or a bg-gradient-* element around them).
    const v = props.get("variant");
    const vLit = v ? literalOf(v.initializer).value : null;
    if (tag === "Button" && (vLit === "on-brand" || vLit === "on-brand-ghost") && !onGradient(node)) {
      add(node.getStart(sf), "on-brand-surface", `variant="${vLit}" outside a gradient surface`, 'on-brand and on-brand-ghost sit only on a brand gradient (PromoCard, MemberSummary, a sign-in page\'s brand panel); off a gradient use variant="primary" (or "ghost")');
    }
    const iconOnly = props.get("iconOnly");
    if (tag === "Button" && iconOnly && literalOf(iconOnly.initializer).value !== false && !hasSpread && !props.has("aria-label") && !props.has("aria-labelledby")) {
      add(node.getStart(sf), "button-icon-only-label", "iconOnly Button has no aria-label", 'add aria-label naming the action, e.g. aria-label="Search members"');
    }
  }

  /** Is this element inside a gradient surface in the same JSX: a PromoCard, MemberSummary or AuthLayout part, or an element with a bg-gradient-* class? */
  const GRADIENT_SURFACES = /^(PromoCard|MemberSummary|AuthLayout\w*)$/;
  function onGradient(node) {
    for (let p = node.parent, depth = 0; p && depth < 40; p = p.parent, depth++) {
      if (ts.isFunctionLike(p)) return false;
      const el = ts.isJsxElement(p) ? p.openingElement : ts.isJsxSelfClosingElement(p) ? p : null;
      if (!el || el === node) continue;
      if (GRADIENT_SURFACES.test(el.tagName.getText(sf))) return true;
      const cls = el.attributes.properties.find((a) => ts.isJsxAttribute(a) && attrName(a) === "className");
      if (cls && /(?:^|[\s:"'])bg-gradient-(?!action)[a-z-]+/.test(cls.getText(sf))) return true;
    }
    return false;
  }

  if (buttonName && ctx.specs.get("Button") && !componentTags.has(buttonName)) componentTags.set(buttonName, ctx.specs.get("Button"));
  // Raw elements a component replaces (Button: <button>; Input: a text-like <input>), from each
  // spec's replacesElements: "button", "input[type=email]", or "input:not([type])" (no type set).
  const rawElements = [...ctx.specs.values()].flatMap((sp) =>
    (sp.replacesElements ?? []).map((sel) => {
      const m = /^([a-z][\w-]*)(?:\[type=["']?([\w-]+)["']?\]|(:not\(\[type\]\)))?$/.exec(sel);
      if (!m) throw new Error(`lint-usage: ${sp.id}.spec.json replacesElements "${sel}": write a tag, tag[type=x] or tag:not([type])`);
      return { tag: m[1], type: m[2] ?? (m[3] ? null : undefined), spec: sp };
    }),
  );
  /** The replaced element a raw tag matches: by tag, and by its type when the entry names one. */
  function replacedBy(node, tag) {
    const entries = rawElements.filter((r) => r.tag === tag);
    if (!entries.length) return null;
    const attrs = node.attributes.properties;
    const typeAttr = attrs.find((a) => ts.isJsxAttribute(a) && attrName(a) === "type");
    const typeLit = typeAttr ? literalOf(typeAttr.initializer) : null;
    const type = typeAttr ? (typeof typeLit.value === "string" ? typeLit.value.toLowerCase() : undefined) : null;
    const spread = attrs.some(ts.isJsxSpreadAttribute);
    for (const r of entries) {
      if (r.type === undefined) return { ...r, seen: `<${tag}>` };
      if (r.type === null && typeAttr === undefined && !spread) return { ...r, seen: `<${tag}> with no type (a text field)` };
      if (typeof r.type === "string" && type === r.type) return { ...r, seen: `<${tag} type="${type}">` };
    }
    return null; // a type no component replaces (hidden, checkbox, file ...), or one set dynamically
  }

  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf);
      const hit = replacedBy(node, tag);
      if (hit) {
        const replaced = hit.spec;
        const typeHint = hit.type && replaced.valueAliases?.type?.[hit.type] ? ` (type="${hit.type}": use ${replaced.valueAliases.type[hit.type]})` : "";
        add(node.getStart(sf), "raw-element", `raw ${hit.seen}`, `use <${replaced.name}> from "${replaced.import?.path ?? `@/components/ui/${replaced.id}`}"${replaced.id === "button" ? " (asChild for links)" : ""}${typeHint}; report a missing component instead of styling <${tag}>`);
      }
      if (componentTags.has(tag)) checkComponent(node, componentTags.get(tag));
      else if (unknownTags.has(tag)) {
        const { imported, sp } = unknownTags.get(tag);
        const parts = [sp.name, ...(sp.parts ?? []).map((pt) => pt.name)].join(", ");
        add(node.getStart(sf), "unknown-component", `${sp.id} has no component ${imported}`, `${sp.id} draws: ${parts} (specs/${sp.id}.spec.json)`);
      }
      if (iconName && tag === iconName) checkIcon(node);
      if (tag === "svg") add(node.getStart(sf), "raw-svg", "raw <svg>", 'draw icons with <Icon name="..." /> from "@/components/ui/icon"; report a missing icon instead of drawing one');
      // style={{ ... }} values
      for (const a of node.attributes.properties) {
        if (!ts.isJsxAttribute(a) || attrName(a) !== "style" || !a.initializer || !ts.isJsxExpression(a.initializer)) continue;
        const obj = a.initializer.expression;
        if (!obj || !ts.isObjectLiteralExpression(obj)) continue;
        for (const p of obj.properties) {
          if (!ts.isPropertyAssignment(p)) continue;
          const key = ts.isStringLiteral(p.name) || ts.isIdentifier(p.name) ? p.name.text : "";
          const v = p.initializer;
          const at = v.getStart(sf);
          const cssKey = key.startsWith("--") ? key : key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
          if (ts.isNumericLiteral(v) && Number(v.text) !== 0 && !UNITLESS.has(key) && !key.startsWith("--")) {
            add(at, "arbitrary-length", `style ${key}: ${v.text} (React adds px)`, lengthHint(ctx, `${v.text}px`, cssKey));
          }
          if (ts.isStringLiteralLike(v)) {
            const lengths = [...stripVars(v.text).matchAll(LENGTH)];
            if (lengths.length) add(at, "arbitrary-length", `style ${key}: "${v.text}"`, lengthHint(ctx, lengths[0][0], cssKey));
            if (COLOUR_PROPS.test(cssKey) && NAMED_COLOURS.has(v.text.trim().toLowerCase())) add(at, "colour-literal", `named colour "${v.text}" in style ${key}`, "use a semantic colour token, e.g. var(--rssb-text-primary)");
          }
        }
      }
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const parent = node.parent;
      const inImport = ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isExternalModuleReference(parent);
      if (!inImport) {
        const attr = ts.isJsxAttribute(parent) ? attrName(parent) : ts.isJsxExpression(parent) && ts.isJsxAttribute(parent.parent) ? attrName(parent.parent) : null;
        const start = node.getStart(sf);
        const raw = text.slice(start, node.getEnd());
        checkColourAndClasses(ctx, add, raw, start, { skipHex: attr !== null && SKIP_HEX_ATTRS.test(attr) });
        checkVars(ctx, add, raw, start, localVars);
        if (inClassContext(node, sf)) checkClasses(ctx, add, raw, start);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

// ---- Public API -------------------------------------------------------------------------------------
/** Lint one file's text. Returns [{ file, line, rule, message, hint }]. */
export function lintText(text, file) {
  const ctx = loadContext();
  const findings = [];
  const seen = new Set();
  const add = (index, rule, message, hint) => {
    const line = lineAt(text, index);
    const key = `${line}|${rule}|${message}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ file, line, rule, message, hint });
  };
  if (/\.css$/.test(file)) lintCss(ctx, text, add);
  else lintScript(ctx, text, file, add);
  return findings.sort((a, b) => a.line - b.line || a.rule.localeCompare(b.rule));
}

/** A product's components/ui/<file> that is byte-identical to registry/ui/<file>: an unchanged copy of the system. */
const UI_COPY = /(?:^|\/)components\/ui\/([\w.-]+\.(?:tsx|ts))$/;
export function unchangedCopyOf(file) {
  const m = UI_COPY.exec(file.split(path.sep).join("/"));
  if (!m) return null;
  const source = path.join(DOCS, "registry", "ui", m[1]);
  const copy = path.resolve(file);
  if (!existsSync(source) || !existsSync(copy) || copy === source) return null;
  return readFileSync(copy).equals(readFileSync(source)) ? `registry/ui/${m[1]}` : null;
}

export const excludedReason = (file) => {
  const listed = EXCLUDED.find(([re]) => re.test(file.split(path.sep).join("/")))?.[1];
  if (listed) return listed;
  return unchangedCopyOf(file) ? "unchanged copy of the component source in registry/ui (an edited copy is linted)" : null;
};
export const format = (f) => `${f.file}:${f.line} ${f.rule} ${f.message} (${f.hint})`;

// ---- CLI ----------------------------------------------------------------------------------------------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.error('Usage: npm run lint:usage -- <files or globs>   e.g. npm run lint:usage -- "app/**/*.tsx" "src/**/*.css"');
    process.exit(2);
  }
  const EXT = /\.(tsx|jsx|ts|js|mjs|css)$/;
  const files = new Set();
  for (const a of args) {
    if (existsSync(a) && statSync(a).isFile()) files.add(a);
    else if (existsSync(a) && statSync(a).isDirectory()) globSync(path.join(a, "**/*")).filter((f) => EXT.test(f)).forEach((f) => files.add(f));
    else globSync(a).filter((f) => EXT.test(f)).forEach((f) => files.add(f));
  }
  if (!files.size) {
    console.error(`lint:usage: no files match ${args.join(" ")}`);
    process.exit(2);
  }
  let total = 0;
  let linted = 0;
  const skipped = new Map();
  for (const f of [...files].sort()) {
    const reason = excludedReason(f);
    if (reason) {
      skipped.set(reason, [...(skipped.get(reason) ?? []), f]);
      continue;
    }
    linted++;
    for (const finding of lintText(readFileSync(f, "utf8"), f)) {
      total++;
      console.log(format(finding));
    }
  }
  for (const [reason, list] of skipped) console.log(`skipped ${list.length} file(s): ${reason}${list.length <= 3 ? ` [${list.join(", ")}]` : ""}`);
  console.log(`${total ? "FAIL" : "ok"}  lint:usage: ${total} finding(s) in ${linted} file(s)`);
  process.exit(total ? 1 : 0);
}
