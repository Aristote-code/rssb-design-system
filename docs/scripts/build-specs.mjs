// Writes ../specs/<component>.spec.json, the machine-readable component spec for agents.
// Usage: npm run specs            regenerate
//        npm run specs -- --check fail (exit 1) if a spec on disk differs from the code
//
// Components are DISCOVERED: every scripts/spec-meta/<id>.json is one component (a new
// component adds its own meta file; nothing here lists components). Sources, per component:
//   registry/ui/<id>.tsx           props (names, types, JSDoc, defaults), variant and size
//                                  unions, the colour-state table, size classes (RSSB preset
//                                  classes, read back to their tokens), dev warnings (TypeScript
//                                  compiler API). Override with "source" / "propsType" in the meta.
//                                  Every other component the file exports is a part ("parts":
//                                  its props, defaults and the element attributes it accepts,
//                                  from its exported props type), so lint:usage checks them all.
//                                  Words ("words"): an exported `<Name>Text` type with its
//                                  `default<Name>Text` (FieldText in field.tsx): every translatable
//                                  word, its type, JSDoc and English default.
//                                  Sizes: the values of the size prop; the tokens of a size are
//                                  the size-named tokens (<anything>-<size>-<role>: button-md-height,
//                                  control-md-height, switch-md-width, selection-md-size) in the
//                                  classes the source keys by that size (an object { sm, md, lg });
//                                  when the source has none, in the registry files it imports
//                                  (Input reads FieldBox's control-*-height in field.tsx).
//   ../tokens/tokens.json          token values (light and dark, aliases resolved)
//   scripts/spec-meta/<id>.json    hand-written judgement: intent, guidance, a11y rules, plus
//                                  group, page, keywords (docs nav) and element
//   @types/react                   the HTML, ARIA and event attributes the component inherits
// Also writes the Components table in ../DESIGN.md, between the components:start and
// components:end markers, from the same meta files.
// Output is deterministic (no dates, stable key order), so --check is a plain text compare.
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { parseStateTable } from "./lib/state-table.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const ROOT = path.join(DOCS, "..");
const OUT_DIR = path.join(ROOT, "specs");
const CHECK = process.argv.includes("--check");

const META_DIR = path.join(here, "spec-meta");
const pascalOf = (id) => id.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
/** Every component, from its meta file: { id, source, propsType, meta, build? }. */
function discover() {
  return readdirSync(META_DIR)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .sort()
    .map((f) => {
      const id = f.replace(/\.json$/, "");
      const meta = JSON.parse(readFileSync(path.join(META_DIR, f), "utf8"));
      return {
        id,
        meta,
        source: meta.source ?? `registry/ui/${id}.tsx`,
        propsType: meta.propsType ?? `${pascalOf(id)}Props`,
        ...(meta.builder === "icon" ? { data: meta.data, list: meta.list, build: buildIcon } : {}),
      };
    });
}

const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const fail = (msg) => {
  console.error(`build-specs: ${msg}`);
  process.exit(1);
};

// ---- Tokens ------------------------------------------------------------------------
const tokens = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
const colourByName = new Map(tokens.color.tokens.map((t) => [t.name, t]));
const FAMILIES = ["spacing", "radius", "border", "motion", "breakpoint", "layer"];
const sizeByName = new Map(FAMILIES.flatMap((f) => (tokens[f]?.tokens ?? []).map((t) => [t.name, { ...t, family: f }])));
const typeStyles = new Map(tokens.type.groups.flatMap((g) => g.styles.map((s) => [s.name, s])));
const isSemanticColour = (n) => /^(text|bg|border|icon)-/.test(n);

function resolveColour(name, theme, seen = new Set()) {
  const t = colourByName.get(name);
  if (!t) fail(`colour token "${name}" is not in tokens.json`);
  if (seen.has(name)) fail(`alias cycle at ${name}`);
  seen.add(name);
  const v = t.value[theme];
  const m = /^\{(.+)\}$/.exec(v);
  return m ? resolveColour(m[1], theme, seen) : v.toLowerCase();
}
/* A fill may be a gradient token (the primary Button's bg-gradient-action, MemberSummary's
   bg-gradient-brand): its source value per theme, marked gradient (npm run tokens writes it eased). */
const gradientOf = (name) => (tokens.gradient?.tokens ?? []).find((g) => `bg-${g.name}` === name);
const colourRef = (name) => {
  if (name === null) return { token: null, value: "transparent" };
  const g = gradientOf(name);
  if (g) return { token: g.name, var: `--rssb-${g.name}`, gradient: true, eased: Boolean(g.ease), light: g.value.light, dark: g.value.dark };
  return { token: name, var: `--rssb-${name}`, light: resolveColour(name, "light"), dark: resolveColour(name, "dark") };
};
/** A shadow token with its light and dark value; null is no shadow. */
const shadowRef = (name) => {
  if (name === null) return { token: null, value: "none" };
  const t = tokens.shadow.tokens.find((x) => x.name === name);
  if (!t) fail(`shadow token "${name}" is not in tokens.json`);
  return { token: name, var: `--rssb-${name}`, light: t.value.light ?? t.value, dark: t.value.dark ?? t.value };
};

/** A spacing/radius component token, with the scale step it equals (as build-tokens.mjs aliases it). */
function sizeRef(name) {
  const t = sizeByName.get(name);
  if (!t) fail(`token "${name}" is not in tokens.json`);
  // Icon boxes (*-icon) alias the icon scale (icon-16/20/24), as build-tokens.mjs writes them.
  const iconBox = t.family === "spacing" && name.endsWith("-icon");
  const scalePrefix = iconBox ? "icon-" : { spacing: "space-", radius: "radius-" }[t.family];
  const step = scalePrefix && !name.startsWith(scalePrefix) && !/^icon-\d+$/.test(name) && [...sizeByName.values()].find((s) => s.family === t.family && s.name.startsWith(scalePrefix) && (!iconBox || /^icon-\d+$/.test(s.name)) && s.value === t.value);
  return { token: name, var: `--rssb-${name}`, value: t.value, ...(t.alias ? { alias: t.alias } : {}), ...(step ? { scaleStep: step.name } : {}) };
}

// ---- @types/react: the attributes a <button> wrapper inherits -----------------------------
function reactInterfaces() {
  const file = path.join(DOCS, "node_modules", "@types", "react", "index.d.ts");
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const out = new Map();
  const visit = (n) => {
    if (ts.isInterfaceDeclaration(n)) {
      const members = new Map();
      for (const m of n.members) {
        if (ts.isPropertySignature(m) && m.name) {
          const name = ts.isStringLiteral(m.name) ? m.name.text : m.name.getText(sf);
          members.set(name, m.type ? m.type.getText(sf).replace(/\s+/g, " ") : "unknown");
        }
      }
      if (!out.has(n.name.text)) out.set(n.name.text, members);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  for (const k of ["ButtonHTMLAttributes", "HTMLAttributes", "AriaAttributes", "DOMAttributes"]) if (!out.has(k)) fail(`@types/react: interface ${k} not found`);
  return out;
}
/** "input" -> "HTMLInputElement": the DOM interface of the element a component renders, for the
    generic <T> in an inherited attribute's type (onChange: ChangeEventHandler<HTMLInputElement>). */
function domInterfaceOf(element) {
  const special = { p: "HTMLParagraphElement", a: "HTMLAnchorElement", img: "HTMLImageElement", ol: "HTMLOListElement", ul: "HTMLUListElement", li: "HTMLLIElement", td: "HTMLTableCellElement", th: "HTMLTableCellElement", h1: "HTMLHeadingElement", h2: "HTMLHeadingElement", h3: "HTMLHeadingElement", fieldset: "HTMLFieldSetElement", textarea: "HTMLTextAreaElement", svg: "SVGSVGElement", dl: "HTMLDListElement", tr: "HTMLTableRowElement", table: "HTMLTableElement", header: "HTMLElement", footer: "HTMLElement", nav: "HTMLElement", section: "HTMLElement", main: "HTMLElement", aside: "HTMLElement", article: "HTMLElement" };
  return special[element] ?? `HTML${element.charAt(0).toUpperCase()}${element.slice(1)}Element`;
}
const cleanType = (t, element = "button") => t.replace(/\s*\|\s*undefined\b/g, "").replace(/<T>/g, `<${domInterfaceOf(element)}>`).trim();
const unionValues = (t) => {
  const parts = cleanType(t).split("|").map((s) => s.trim());
  return parts.every((p) => /^"[^"]*"$/.test(p)) ? parts.map((p) => p.slice(1, -1)) : null;
};

/** A default value as JSON: "primary", false, 0; anything else as its source text. */
function literalValue(node, sf) {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  // A default of null is no default at all (defaultValue = null: nothing until set).
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  return node.getText(sf);
}

/** Defaults of a render function: its destructured first parameter, and a destructuring of that
    parameter in its body (function Control(props, ref) { const { size = "md" } = props; }). */
function bodyDefaultsOf(fn, sf) {
  const d = defaultsOf(fn, sf);
  const param = fn?.parameters?.[0];
  if (!param || !ts.isIdentifier(param.name) || !fn.body || !ts.isBlock(fn.body)) return d;
  for (const st of fn.body.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const decl of st.declarationList.declarations) {
      if (!ts.isObjectBindingPattern(decl.name) || !decl.initializer || !ts.isIdentifier(decl.initializer) || decl.initializer.text !== param.name.text) continue;
      for (const el of decl.name.elements) {
        if (!el.initializer || el.dotDotDotToken) continue;
        const key = (el.propertyName ?? el.name).getText(sf).replace(/^"|"$/g, "");
        if (!d.has(key)) d.set(key, literalValue(el.initializer, sf));
      }
    }
  }
  return d;
}

/** Every component-like function of a file (a function declaration, or a const holding a function
    or a forwardRef of one) by name, with its defaults. */
function innerDefaultsOf(sf) {
  const out = new Map();
  const visit = (n) => {
    if (ts.isFunctionDeclaration(n) && n.name) out.set(n.name.text, bodyDefaultsOf(n, sf));
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) {
      let fn = n.initializer;
      if (ts.isCallExpression(fn) && /(^|\.)forwardRef$/.test(fn.expression.getText(sf))) fn = fn.arguments[0];
      if (fn && (ts.isFunctionExpression(fn) || ts.isArrowFunction(fn))) out.set(n.name.text, bodyDefaultsOf(fn, sf));
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

/** A component's defaults plus those of an inner part it renders with its props spread in
    (<AmountControl ref={ref} size={size} {...props} />): the inner part's default for a prop the
    component neither sets itself nor passes by name is the prop's real default (currency "RWF"). */
function withPassedDefaults(fn, defaults, inner, sf) {
  const out = new Map(defaults);
  const visit = (n) => {
    if ((ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) && n.attributes.properties.some(ts.isJsxSpreadAttribute)) {
      const own = inner.get(n.tagName.getText(sf));
      if (own) {
        const named = new Set(n.attributes.properties.filter(ts.isJsxAttribute).map((a) => a.name.getText(sf)));
        for (const [k, v] of own) if (!out.has(k) && !named.has(k)) out.set(k, v);
      }
    }
    ts.forEachChild(n, visit);
  };
  if (fn) visit(fn);
  return out;
}

/** One prop of a props type literal: name, type, allowed values, default, required, JSDoc. */
/** A @deprecated JSDoc tag on a node: an old name kept for one release (RELEASING.md, Deprecation). */
const isDeprecated = (node) => ts.getJSDocTags(node).some((t) => t.tagName.text === "deprecated");

/** The value of a `@default "soft"` JSDoc tag (a prop whose default the code cannot state in its destructuring), or undefined. */
function jsDocDefault(m) {
  const tag = ts.getJSDocTags(m).find((t) => t.tagName.text === "default");
  if (!tag) return undefined;
  const raw = (typeof tag.comment === "string" ? tag.comment : "").trim();
  if (/^".*"$/.test(raw)) return raw.slice(1, -1);
  if (raw === "true" || raw === "false") return raw === "true";
  return raw !== "" && !Number.isNaN(Number(raw)) ? Number(raw) : raw || undefined;
}

/**
 * The allowed values of a union type: string literals and named unions (ButtonVariant). A member that
 * names a @deprecated alias (old values kept for one release) is left out: the spec lists only what
 * to write, and lint:usage flags the rest with its valueAliases. Null when a member is not a value.
 */
function unionValuesOf(node, sf, aliases, deprecatedTypes) {
  if (!node || !ts.isUnionTypeNode(node)) return null;
  const out = [];
  for (const t of node.types) {
    if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) out.push(t.literal.text);
    else if (ts.isTypeReferenceNode(t) && deprecatedTypes?.has(t.typeName.getText(sf))) continue;
    else if (ts.isTypeReferenceNode(t) && aliases.has(t.typeName.getText(sf))) out.push(...aliases.get(t.typeName.getText(sf)));
    else return null;
  }
  return out.length ? out : null;
}

function ownProp(m, sf, aliases, defaults, deprecatedTypes) {
  const name = m.name.getText(sf).replace(/^"|"$/g, "");
  const typeText = m.type ? m.type.getText(sf) : "unknown";
  const doc = ts.getJSDocCommentsAndTags(m).map((d) => (typeof d.comment === "string" ? d.comment : "")).join(" ").trim();
  // A named union (ButtonVariant) or an inline one ("start" | "end"): its values are the allowed values.
  const values = aliases.get(typeText) ?? unionValuesOf(m.type, sf, aliases, deprecatedTypes);
  const docDefault = jsDocDefault(m);
  return {
    name,
    type: values ? values.map((v) => `"${v}"`).join(" | ") : typeText.replace(/^React\./, ""),
    ...(values ? { values } : {}),
    // An RSSB icon name: the allowed values are the names list of the Icon spec.
    ...(typeText === "IconName" ? { valuesFrom: "icon.spec.json#/names" } : {}),
    default: defaults.has(name) ? defaults.get(name) : docDefault !== undefined ? docDefault : null,
    required: !m.questionToken,
    source: "own",
    description: doc,
  };
}

/** Default values of a render function's destructured first parameter: prop -> value. */
function defaultsOf(fn, sf) {
  const d = new Map();
  const param = fn?.parameters?.[0];
  if (!param || !ts.isObjectBindingPattern(param.name)) return d;
  for (const el of param.name.elements) {
    if (!el.initializer || el.dotDotDotToken) continue;
    const key = (el.propertyName ?? el.name).getText(sf).replace(/^"|"$/g, "");
    d.set(key, literalValue(el.initializer, sf));
  }
  return d;
}

/** "HTMLDivElement" -> "div", "HTMLParagraphElement" -> "p", "HTMLFieldSetElement" -> "fieldset". */
function elementOf(typeName) {
  const special = { HTMLParagraphElement: "p", HTMLAnchorElement: "a", HTMLImageElement: "img", HTMLOListElement: "ol", HTMLUListElement: "ul", HTMLLIElement: "li", HTMLTableCellElement: "td", HTMLHeadingElement: "h2" };
  return special[typeName] ?? typeName.replace(/^HTML/, "").replace(/Element$/, "").toLowerCase();
}

/**
 * Every component a registry file exports other than `mainName`, in source order: the parts of a
 * multi-part component (DropdownMenuTrigger, DropdownMenuContent ...; Fieldset, FieldLabel ...).
 * A component is an exported PascalCase function, or an exported const made with forwardRef. Its
 * props come from its props type (named or inline): own props from the type literal; element
 * attributes from React.*HTMLAttributes<HTML*Element> (with Omit<..., "x"> taken off).
 */
function parseParts(file, mainName, aliases, react, deprecatedTypes) {
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const typeAliases = new Map();
  for (const st of sf.statements) if (ts.isTypeAliasDeclaration(st)) typeAliases.set(st.name.text, st.type);
  const exported = (st) => (ts.canHaveModifiers(st) ? ts.getModifiers(st) ?? [] : []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  const isComponentName = (n) => /^[A-Z][a-z]\w*$/.test(n);
  const docOf = (node) => ts.getJSDocCommentsAndTags(node).map((d) => (typeof d.comment === "string" ? d.comment : "")).join(" ").replace(/\s+/g, " ").trim();

  /** A props type node -> { members, inherits: [{ iface, element, omit }], extendsText }. */
  const resolveType = (node, omit = []) => {
    const out = { members: [], inherits: [], extendsText: [] };
    if (!node) return out;
    const merge = (r) => {
      out.members.push(...r.members);
      out.inherits.push(...r.inherits);
      out.extendsText.push(...r.extendsText);
    };
    if (ts.isParenthesizedTypeNode(node)) return resolveType(node.type, omit);
    if (ts.isIntersectionTypeNode(node)) {
      for (const t of node.types) merge(resolveType(t, omit));
      return out;
    }
    if (ts.isTypeLiteralNode(node)) {
      out.members.push(...node.members.filter((m) => ts.isPropertySignature(m) && !isDeprecated(m) && !omit.includes(m.name.getText(sf).replace(/^"|"$/g, ""))));
      return out;
    }
    if (ts.isTypeReferenceNode(node)) {
      const name = node.typeName.getText(sf);
      const args = node.typeArguments ?? [];
      if (typeAliases.has(name)) return resolveType(typeAliases.get(name), omit);
      if (name === "Omit" && args.length === 2) {
        const keys = (ts.isUnionTypeNode(args[1]) ? args[1].types : [args[1]]).filter((t) => ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)).map((t) => t.literal.text);
        const inner = resolveType(args[0], [...omit, ...keys]);
        inner.extendsText = [node.getText(sf)];
        return inner;
      }
      const html = /^(?:React\.)?(\w*HTMLAttributes)$/.exec(name);
      if (html && args.length === 1) {
        const iface = html[1];
        if (!react.has(iface)) fail(`${rel(file)}: ${iface} is not an @types/react interface`);
        out.inherits.push({ iface, element: elementOf(args[0].getText(sf)), omit: [...omit].sort() });
        out.extendsText.push(node.getText(sf));
        return out;
      }
      if (name === "Record" && args[1]?.kind === ts.SyntaxKind.NeverKeyword) return out; // no props at all
      out.extendsText.push(node.getText(sf));
      return out;
    }
    out.extendsText.push(node.getText(sf));
    return out;
  };

  const found = [];
  const inner = innerDefaultsOf(sf);
  for (const st of sf.statements) {
    if (!exported(st)) continue;
    if (ts.isFunctionDeclaration(st) && st.name && isComponentName(st.name.text)) {
      found.push({ name: st.name.text, typeNode: st.parameters[0]?.type, fn: st, doc: docOf(st) });
    }
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        if (!ts.isIdentifier(d.name) || !isComponentName(d.name.text) || !d.initializer || !ts.isCallExpression(d.initializer)) continue;
        const call = d.initializer;
        if (!/(^|\.)forwardRef$/.test(call.expression.getText(sf))) continue;
        found.push({ name: d.name.text, typeNode: call.typeArguments?.[1], fn: call.arguments[0], doc: docOf(d) });
      }
    }
  }
  return found
    .filter((f) => f.name !== mainName)
    .map((f) => {
      const r = resolveType(f.typeNode);
      const defaults = withPassedDefaults(f.fn, defaultsOf(f.fn, sf), inner, sf);
      const typeName = f.typeNode && ts.isTypeReferenceNode(f.typeNode) && typeAliases.has(f.typeNode.typeName.getText(sf)) ? f.typeNode.typeName.getText(sf) : null;
      if (r.inherits.length > 1) fail(`${rel(file)}: ${f.name} inherits from more than one element (${r.inherits.map((i) => i.iface).join(", ")})`);
      const inherit = r.inherits[0] ?? null;
      return {
        name: f.name,
        description: f.doc,
        propsType: typeName,
        extends: r.extendsText,
        props: r.members.map((m) => ownProp(m, sf, aliases, defaults, deprecatedTypes)),
        htmlAttributes: inherit ? { element: inherit.element, from: inherit.iface, omit: inherit.omit } : null,
      };
    });
}

/**
 * The translatable words a registry file exports: an exported type `<Name>Text` (a type literal)
 * with an exported constant `default<Name>Text`. Null when the file has none. FieldText in
 * field.tsx holds the words of every RSSB form control, set with FieldTextProvider.
 */
function parseWords(file) {
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const exported = (st) => (ts.canHaveModifiers(st) ? ts.getModifiers(st) ?? [] : []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  const type = sf.statements.find((st) => ts.isTypeAliasDeclaration(st) && exported(st) && /^[A-Z]\w*Text$/.test(st.name.text) && ts.isTypeLiteralNode(st.type));
  if (!type) return null;
  const constName = `default${type.name.text}`;
  let defaults = null;
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st) || !exported(st)) continue;
    for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.name.text === constName && d.initializer && ts.isObjectLiteralExpression(d.initializer)) defaults = d.initializer;
  }
  if (!defaults) fail(`${rel(file)}: exports type ${type.name.text} but no ${constName} object`);
  const defaultOf = new Map(
    defaults.properties.filter(ts.isPropertyAssignment).map((pa) => {
      const v = pa.initializer;
      return [pa.name.getText(sf).replace(/^"|"$/g, ""), ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v) ? v.text : v.getText(sf)];
    }),
  );
  const items = type.type.members.filter(ts.isPropertySignature).map((m) => {
    const name = m.name.getText(sf).replace(/^"|"$/g, "");
    // An optional key (Rating's stars) may have no default: nothing is shown until the product gives it.
    if (!defaultOf.has(name) && !m.questionToken) fail(`${rel(file)}: ${constName} has no English default for ${name}`);
    const doc = ts.getJSDocCommentsAndTags(m).map((d) => (typeof d.comment === "string" ? d.comment : "")).join(" ").replace(/\s+/g, " ").trim();
    return { name, type: m.type ? m.type.getText(sf) : "string", ...(m.questionToken ? { optional: true } : {}), description: doc, default: defaultOf.has(name) ? defaultOf.get(name) : null };
  });
  return { type: type.name.text, defaults: constName, provider: `${type.name.text}Provider`, items };
}

/** The element attributes an interface brings, with its chain (LabelHTMLAttributes, HTMLAttributes, AriaAttributes, DOMAttributes). */
function attributeSet(iface, react) {
  const chain = [...(iface === "HTMLAttributes" ? [] : [iface]), "HTMLAttributes", "AriaAttributes", "DOMAttributes"];
  for (const k of chain) if (!react.has(k)) fail(`@types/react: interface ${k} not found`);
  return [...new Set(chain.flatMap((k) => [...react.get(k).keys()]))].sort();
}

/**
 * Size-named tokens (<anything>-<size>-<role>) in the classes a source keys by size: every object
 * literal whose keys are all size values ({ sm: "h-control-sm-height ...", md: ... }). size -> Set.
 */
function sizeKeyedTokens(file, sizeValues) {
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out = new Map(sizeValues.map((v) => [v, new Set()]));
  const keyOf = (p) => (p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : null);
  const visit = (n) => {
    if (ts.isObjectLiteralExpression(n) && n.properties.length >= 2) {
      const keys = n.properties.map((p) => (ts.isPropertyAssignment(p) ? keyOf(p) : null));
      if (keys.every((k) => k !== null && sizeValues.includes(k))) {
        n.properties.forEach((p, i) => {
          for (const tok of classTokens(p.initializer.getText(sf))) if (sizeByName.has(tok) && tok.includes(`-${keys[i]}-`)) out.get(keys[i]).add(tok);
        });
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  // Relative imports of registry files ("./field"), for the fallback.
  const imports = sf.statements
    .filter((st) => ts.isImportDeclaration(st) && /^\.\//.test(st.moduleSpecifier.text))
    .map((st) => path.join(path.dirname(file), `${st.moduleSpecifier.text}.tsx`))
    .filter((f) => existsSync(f));
  return { tokens: out, imports };
}

// ---- Component source -------------------------------------------------------------------
function parseComponent(file, propsTypeName) {
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const aliases = new Map(); // type alias name -> union values
  const deprecatedTypes = new Set(); // type aliases marked @deprecated: old names kept for one release
  const consts = new Map(); // const name -> initializer node
  let propsType = null;
  let defaults = new Map();
  // Props renamed in the destructuring (size: sizeProp) and the ?? fallbacks that give them a value
  // later (const size = group?.size ?? sizeProp ?? "md"): that literal is the prop's real default.
  let renamed = new Map();
  let ownDefaults = null;
  const fallbacks = [];
  const warnings = [];

  const visit = (n) => {
    if (ts.isTypeAliasDeclaration(n) && isDeprecated(n)) deprecatedTypes.add(n.name.text);
    else if (ts.isTypeAliasDeclaration(n)) {
      if (ts.isUnionTypeNode(n.type) && n.type.types.every((t) => ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal))) {
        aliases.set(n.name.text, n.type.types.map((t) => t.literal.text));
      }
      // A one-value "union" (export type XVariant = "default") is a literal type.
      if (ts.isLiteralTypeNode(n.type) && ts.isStringLiteral(n.type.literal)) aliases.set(n.name.text, [n.type.literal.text]);
      if (n.name.text === propsTypeName) propsType = n.type;
    }
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) consts.set(n.name.text, n.initializer);
    // Defaults: the destructured first parameter of the render function: the destructuring with the
    // most defaults, and over it the component's own render function (forwardRef<El, Props>(function
    // ...) or a parameter typed Props), whose defaults win (a file can hold other parts with props of
    // their own and more defaults, such as ButtonGroupItem beside ButtonGroup).
    if ((ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n) || ts.isArrowFunction(n)) && n.parameters[0] && ts.isObjectBindingPattern(n.parameters[0].name)) {
      const d = new Map();
      const r = new Map();
      for (const el of n.parameters[0].name.elements) {
        // Keyed by the prop name, also when it is renamed (disabled: disabledProp = false).
        if (el.initializer && ts.isIdentifier(el.name)) d.set((el.propertyName ?? el.name).getText(sf).replace(/^"|"$/g, ""), literalValue(el.initializer, sf));
        if (el.propertyName && ts.isIdentifier(el.name) && !el.initializer) r.set(el.name.text, el.propertyName.getText(sf).replace(/^"|"$/g, ""));
      }
      const call = n.parent && ts.isCallExpression(n.parent) && n.parent.arguments[0] === n ? n.parent : null;
      const own = (call?.typeArguments ?? []).some((a) => a.getText(sf) === propsTypeName) || n.parameters[0].type?.getText(sf) === propsTypeName;
      if (own && !ownDefaults) ownDefaults = { d, r, fn: n };
      if (d.size > defaults.size) {
        defaults = d;
        renamed = r;
      }
    }
    if (ts.isVariableDeclaration(n) && n.initializer && ts.isBinaryExpression(n.initializer) && n.initializer.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken && ts.isStringLiteralLike(n.initializer.right)) {
      const names = [];
      for (let e = n.initializer.left; ; e = e.left) {
        const operand = ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken ? e.right : e;
        if (ts.isIdentifier(operand)) names.push(operand.text);
        if (!(ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken)) break;
      }
      fallbacks.push({ names, value: n.initializer.right.text });
    }
    if (ts.isCallExpression(n) && n.expression.getText(sf) === "console.warn" && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) {
      warnings.push(n.arguments[0].text);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (!propsType) fail(`${rel(file)}: type ${propsTypeName} not found`);
  if (ownDefaults) {
    defaults = new Map([...defaults, ...ownDefaults.d]);
    renamed = new Map([...renamed, ...ownDefaults.r]);
    defaults = withPassedDefaults(ownDefaults.fn, defaults, innerDefaultsOf(sf), sf);
  }
  for (const { names, value } of fallbacks) {
    for (const local of names) {
      const prop = renamed.get(local);
      if (prop && local === `${prop}Prop` && !defaults.has(prop)) defaults.set(prop, value);
    }
  }

  // Own props: the type literal inside the intersection; the rest is what it extends.
  const parts = ts.isIntersectionTypeNode(propsType) ? propsType.types : [propsType];
  const literal = parts.find(ts.isTypeLiteralNode);
  const extendsText = parts.filter((p) => !ts.isTypeLiteralNode(p)).map((p) => p.getText(sf));
  // A @deprecated prop (an old name kept for one release) is accepted by the code but left out of the
  // spec: its propAliases entry points lint:usage at the new name.
  const own = literal.members.filter((m) => ts.isPropertySignature(m) && !isDeprecated(m)).map((m) => ownProp(m, sf, aliases, defaults, deprecatedTypes));

  // Object literal of string-keyed objects, e.g. `const colours = { primary: { bg: "bg-primary" } }`.
  const objectOf = (name) => {
    const init = consts.get(name);
    if (!init || !ts.isObjectLiteralExpression(init)) fail(`${rel(file)}: const ${name} is not an object literal`);
    return init;
  };
  // The colour-state table (scripts/lib/state-table.mjs): token per variant and state.
  const table = parseStateTable(text) ?? [];
  const colours = Object.fromEntries(table.map((v) => [v.name, v.c]));
  const classesOf = (name) =>
    consts.has(name) ? Object.fromEntries(objectOf(name).properties.map((p) => [p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : p.name.getText(sf), ts.isStringLiteralLike(p.initializer) ? p.initializer.text : p.initializer.getText(sf)])) : {};
  const baseInit = consts.get("base");
  const baseText = baseInit ? baseInit.getText(sf) : "";

  return { aliases, deprecatedTypes, own, extendsText, defaults, colours, sizes: classesOf("sizes"), paddingX: classesOf("paddingX"), baseText, warnings };
}

// ---- Classes -> tokens ------------------------------------------------------------------------------
// The component sources use RSSB preset classes (h-button-md-height, rounded-button-radius,
// text-button-md-label, size-icon-16) and, where no class exists, var(--rssb-*) in an arbitrary
// value. Both are read back to token names.
const UTIL = /^-?(?:h|w|size|min-h|min-w|max-w|p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-x|space-y|inset|top|left|right|bottom|rounded(?:-[trblse]{1,2})?|text|font|duration|ease|shadow|border|bg|outline|ring|divide)-(.+)$/;
const classTokens = (s) => {
  const out = new Set([...s.matchAll(/var\(--rssb-([\w-]+)\)/g)].map((m) => m[1]));
  for (const raw of s.split(/[\s"'`,]+/)) {
    const cls = raw.replace(/^.*:/, "").replace(/^!/, "");
    if (cls === "border") out.add("border-width");
    if (cls === "focus-ring") for (const t of ["focus-ring-width", "focus-ring-offset", "border-focus"]) out.add(t);
    const m = UTIL.exec(cls);
    if (!m) continue;
    const key = m[1];
    const util = cls.slice(0, cls.length - key.length - 1).replace(/^-/, "");
    const candidates = util === "rounded" || util.startsWith("rounded-") ? [`radius-${key}`, key] : util === "shadow" ? [`shadow-${key}`] : util === "duration" ? [`duration-${key}`] : util === "ease" ? [`ease-${key}`] : util === "font" ? [`font-${key}`] : util === "text" || util === "bg" || util === "border" ? [key, `${util}-${key}`] : [`space-${key}`, key];
    const hit = candidates.find((c) => sizeByName.has(c) || typeStyles.has(c) || colourByName.has(c) || /^font-(sans|mono)$/.test(c));
    if (hit) out.add(typeStyles.has(hit) ? `type-${hit}-size` : hit);
  }
  return [...out];
};


// ---- Build one spec ------------------------------------------------------------------------
/** The @types/react interfaces an element's props come from, most specific first. */
const ELEMENT_ATTRS = { button: "ButtonHTMLAttributes", input: "InputHTMLAttributes", textarea: "TextareaHTMLAttributes", select: "SelectHTMLAttributes", a: "AnchorHTMLAttributes", label: "LabelHTMLAttributes", img: "ImgHTMLAttributes", dialog: "DialogHTMLAttributes", table: "TableHTMLAttributes", td: "TdHTMLAttributes", th: "ThHTMLAttributes", form: "FormHTMLAttributes", li: "LiHTMLAttributes", ol: "OlHTMLAttributes" };

function build({ id, source, propsType, meta }, react) {
  const file = path.join(DOCS, source);
  const metaFile = path.join(here, "spec-meta", `${id}.json`);
  if (!existsSync(file)) fail(`${rel(metaFile)}: component source ${source} does not exist`);
  const c = parseComponent(file, propsType);
  const pascal = pascalOf(id);
  // The axis the spec's "variants" (guidance and colour tokens) describe: the variant prop, or the
  // prop the meta names in variantsProp when the colour table is keyed by another axis (Badge and
  // Alert by tone, EmptyState by kind: DESIGN.md, Naming). Values from the <Name><Axis> union.
  const variantsProp = meta.variantsProp ?? "variant";
  const variantValues = c.aliases.get(`${pascal}${variantsProp[0].toUpperCase()}${variantsProp.slice(1)}`) ?? [];
  // The component whose props are the spec's top-level props, when it is not the root export
  // (Drawer's are DrawerContent's): propsOf. The root and every other part go in "parts".
  const propsOf = meta.propsOf ?? meta.name;
  // Sizes: the <Name>Size union, or the values of the size prop (Input: ControlSize from field.tsx).
  const sizeValues = c.aliases.get(`${pascal}Size`) ?? c.own.find((p) => p.name === "size")?.values ?? [];
  const metaVariants = meta.variants ?? {};
  const metaSizes = meta.sizes ?? {};
  const metaSlots = meta.slots ?? {};

  // Meta must match the code exactly: a new variant, size or state needs its guidance written.
  const same = (a, b, what) => {
    const missing = a.filter((x) => !b.includes(x));
    const extra = b.filter((x) => !a.includes(x));
    if (missing.length || extra.length)
      fail(`${rel(metaFile)} ${what} out of step with ${source}: missing [${missing.join(", ")}], not in code [${extra.join(", ")}]`);
  };
  same(variantValues, Object.keys(metaVariants), "variants");
  same(sizeValues, Object.keys(metaSizes), "sizes");
  if (variantValues.length) same(Object.keys(c.colours), variantValues, "colour table");
  const ownNames = c.own.map((p) => p.name);
  for (const slot of Object.keys(metaSlots)) if (slot !== "children" && !ownNames.includes(slot)) fail(`${rel(metaFile)}: slot ${slot} is not a prop`);

  // Inherited attributes from @types/react, for the element the component renders.
  const element = meta.element ?? "div";
  const chain = [...(ELEMENT_ATTRS[element] ? [ELEMENT_ATTRS[element]] : []), "HTMLAttributes", "AriaAttributes", "DOMAttributes"];
  for (const k of chain) if (!react.has(k)) fail(`@types/react: interface ${k} not found (element ${element})`);
  const inheritedType = (name) => {
    for (const k of chain) if (react.get(k).has(name)) return react.get(k).get(name);
    return null;
  };
  const inherited = Object.entries(meta.inheritedProps ?? {}).map(([name, m]) => {
    const t = m.type ?? inheritedType(name);
    if (!t) fail(`${rel(metaFile)}: inherited prop ${name} is not an attribute of <${element}>`);
    const values = unionValues(t);
    return {
      name,
      type: cleanType(t, element).replace(/^React\./, ""),
      ...(values ? { values } : {}),
      default: c.defaults.has(name) ? c.defaults.get(name) : null,
      required: Boolean(m.required),
      source: "inherited",
      description: m.description,
    };
  });
  const htmlAttributes = [...new Set(chain.flatMap((k) => [...react.get(k).keys()]))]
    .filter((n) => !ownNames.includes(n))
    .sort();

  // Colours per variant and state (only the states the table has).
  const STATE_KEYS = { default: ["bg", "fg", "border"], hover: ["bgHover", "fgHover", "border"], pressed: ["bgPressed", "fgPressed", "border"], disabled: ["bgDisabled", "fgDisabled", "borderDisabled"], solid: ["bgSolid", "fgSolid", "border"] };
  const variants = variantValues.map((v) => {
    const col = c.colours[v];
    const tokensByState = Object.fromEntries(
      Object.entries(STATE_KEYS)
        .filter(([, [, fg]]) => fg in col)
        .map(([state, [bg, fg, border]]) => [
          state,
          {
            // A gradient fill (primary): hover and pressed are veils over the gradient, and the solid
            // fallback (bgBase) is named.
            ...(col.bgBase && (state === "hover" || state === "pressed")
              ? { background: colourRef(col.bg), veil: colourRef(col[bg] ?? null) }
              : { background: colourRef(col[bg] ?? null) }),
            ...(col.bgBase && state !== "disabled" ? { fallback: colourRef(col.bgBase) } : {}),
            label: colourRef(col[fg]),
            border: colourRef(col[border] ?? null),
            // A variant with a shadow (Outline, Destructive) keeps it while enabled; shadowDisabled when disabled.
            ...("shadow" in col ? { shadow: shadowRef(state === "disabled" ? (col.shadowDisabled ?? null) : (col.shadow ?? null)) } : {}),
          },
        ]),
    );
    // The focus ring: border-focus, or the table's ring (border-focus-error on the red variants).
    tokensByState["focus-visible"] = { ...tokensByState.default, outline: colourRef(col.ring ?? "border-focus") };
    if (meta.states?.loading) tokensByState.loading = tokensByState.default;
    return { name: v, default: c.defaults.get(variantsProp) === v || c.own.find((p) => p.name === variantsProp)?.default === v, ...metaVariants[v], tokens: tokensByState };
  });
  for (const v of variants) for (const s of Object.values(v.tokens)) for (const [part, r] of Object.entries(s)) if (part !== "shadow" && r.token && !r.gradient && !isSemanticColour(r.token)) fail(`${v.name} uses primitive ${r.token}`);

  // Sizes: the size-named tokens (<anything>-<size>-<role>) in the classes the source keys by size;
  // a source with none (Input) takes them from the registry files it imports (field.tsx). A role is
  // the token's suffix; the component's own token (<id>-<size>-<role>) wins over a shared one. A
  // control drawn in the field box (it imports field.tsx) takes the field's sizes only, never those of
  // a Button it also draws beside or inside the box (SearchField's submit, DatePicker's month Buttons).
  let keyed = sizeKeyedTokens(file, sizeValues);
  if (sizeValues.length && sizeValues.every((s) => !keyed.tokens.get(s).size)) {
    const merged = new Map(sizeValues.map((s) => [s, new Set()]));
    const fieldFile = keyed.imports.find((f) => path.basename(f) === "field.tsx");
    for (const f of fieldFile ? [fieldFile] : keyed.imports) for (const [s, set] of sizeKeyedTokens(f, sizeValues).tokens) for (const t of set) merged.get(s).add(t);
    keyed = { tokens: merged, imports: keyed.imports };
  }
  const ROLES = { height: "height", width: "width", paddingX: "padding-x", paddingY: "padding-y", gap: "gap", icon: "icon", box: "size" };
  const sizes = sizeValues.map((s) => {
    const used = classTokens(`${c.sizes[s] ?? ""} ${c.paddingX[s] ?? ""}`);
    const sized = [...keyed.tokens.get(s)].sort();
    const pick = (suffix) => {
      const hit = sized.find((t) => t === `${id}-${s}-${suffix}`) ?? sized.find((t) => t.endsWith(`-${s}-${suffix}`));
      return hit ? sizeRef(hit) : undefined;
    };
    const styleName = used.find((u) => u.startsWith("type-") && u.endsWith("-size"))?.replace(/^type-/, "").replace(/-size$/, "");
    const style = typeStyles.get(styleName);
    const out = {
      name: s,
      default: c.defaults.get("size") === s,
      use: metaSizes[s].use,
      ...Object.fromEntries(Object.entries(ROLES).map(([key, suffix]) => [key, pick(suffix)])),
      label: style ? { style: styleName, fontSize: style.fontSize, lineHeight: style.lineHeight, fontWeight: style.fontWeight } : undefined,
      iconOnlyWidth: c.aliases.has("ButtonSize") || ownNames.includes("iconOnly") ? pick("height")?.value : undefined,
      tokens: sized,
    };
    // A size not keyed by its size name lists the size and spacing tokens its classes use:
    // Badge (padding and type only, no height token by design) and Avatar (avatar-16 … avatar-64, named by pixels).
    if (!out.tokens.length) out.tokens = used.filter((u) => sizeByName.has(u)).sort();
    if (!out.tokens.length)
      fail(`${source}: size ${s} uses no size token. Key the size classes by size ({ ${sizeValues.join(", ")} }) and use a token named <name>-${s}-<role> (h-${id}-${s}-height, h-control-${s}-height, size-selection-${s}-size)`);
    return Object.fromEntries(Object.entries(out).filter(([, val]) => val !== undefined));
  });

  // Parts: every other component the file exports, with its props and element attributes.
  // A part's old prop names (TopBarNotifications label ...): spec-meta partPropAliases, by part name.
  const partAliases = meta.partPropAliases ?? {};
  const parts = parseParts(file, propsOf, c.aliases, react, c.deprecatedTypes).map((p) => (partAliases[p.name] ? { ...p, propAliases: partAliases[p.name] } : p));
  for (const name of Object.keys(partAliases)) if (!parts.some((p) => p.name === name)) fail(`${rel(metaFile)}: partPropAliases names ${name}, which is not a part of ${source}`);
  const words = parseWords(file);
  const htmlAttributeSets = Object.fromEntries([...new Set(parts.map((p) => p.htmlAttributes?.from).filter(Boolean))].sort().map((iface) => [iface, attributeSet(iface, react)]));

  const shared = classTokens(c.baseText).filter((n) => !n.startsWith("type-"));
  const fontValue = (n) => {
    const fam = /^font-(\w+)$/.exec(n)?.[1];
    if (!fam || !tokens.type.families[fam]) fail(`${source}: --rssb-${n} is not a colour, size or font token`);
    return { token: n, var: `--rssb-${n}`, value: tokens.type.families[fam] };
  };
  const sharedTokens = shared.map((n) => (colourByName.has(n) ? colourRef(n) : sizeByName.has(n) ? sizeRef(n) : fontValue(n)));

  const states = Object.entries(meta.states ?? { default: { trigger: "At rest.", behaviour: "Default look." } }).map(([name, s]) => ({ name, ...s }));
  if (!states.some((st) => st.name === "default")) fail(`${rel(metaFile)}: states must include "default"`);

  const slots = Object.entries(metaSlots).map(([name, description]) => ({ name, description }));

  const related = (meta.related ?? []).map((r) => ({ ...r, available: existsSync(path.join(DOCS, "registry", "ui", `${r.id}.tsx`)) }));

  return {
    name: meta.name,
    ...(propsOf !== meta.name ? { propsOf } : {}),
    ...(meta.title ? { title: meta.title } : {}),
    id,
    status: meta.status,
    summary: meta.summary,
    group: meta.group,
    page: meta.page ?? null,
    generated: {
      by: "docs/scripts/build-specs.mjs",
      from: [rel(file), "tokens/tokens.json", rel(metaFile), "docs/node_modules/@types/react/index.d.ts"],
      regenerate: "cd docs && npm run specs",
      note: "Generated file. Do not edit by hand; change the sources and regenerate.",
    },
    themes: {
      light: "Values from the RSSB Figma file (exceptions in tokens/PROPOSALS.md).",
      dark: "PROPOSAL, not yet in Figma (tokens/PROPOSALS.md section 1). Use the semantic tokens; never hard-code a dark value.",
    },
    import: {
      statement: `import { ${meta.name} } from "${meta.importPath}";`,
      path: meta.importPath,
      registry: `docs/${source}`,
      howToInstall: `Copy docs/${source} to ${meta.importPath.replace(/^@\//, "")}.tsx unchanged.`,
      dependencies: meta.dependencies ?? [],
    },
    element,
    replacesElements: meta.replacesElements ?? [],
    extends: c.extendsText,
    props: [...c.own, ...inherited],
    parts,
    ...(words ? { words } : {}),
    ...(variantsProp !== "variant" ? { variantsProp } : {}),
    variants,
    sizes,
    states,
    slots,
    sharedTokens,
    accessibility: meta.accessibility ?? [],
    devWarnings: c.warnings,
    related,
    propAliases: meta.propAliases ?? {},
    valueAliases: meta.valueAliases ?? {},
    htmlAttributes,
    htmlAttributeSets,
  };
}

// ---- Icon spec ------------------------------------------------------------------------------
/** specs/icon.spec.json: props from icon.tsx, names from the generated icon-data.ts, sizes from tokens. */
function buildIcon({ id, source, propsType: propsTypeName, data, list: listPath }) {
  const file = path.join(DOCS, source);
  const dataFile = path.join(DOCS, data);
  const listFile = path.join(DOCS, listPath);
  const metaFile = path.join(here, "spec-meta", `${id}.json`);
  const meta = JSON.parse(readFileSync(metaFile, "utf8"));
  const list = JSON.parse(readFileSync(listFile, "utf8"));
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

  // Names: the generated union, in its order (sorted by the generator).
  const dataText = readFileSync(dataFile, "utf8");
  const names = [...(/ICON_NAMES = \[([\s\S]*?)\] as const/.exec(dataText)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  if (!names.length) fail(`${rel(dataFile)}: ICON_NAMES not found (run npm run icons)`);
  const listed = list.icons.map((i) => i.name).sort();
  if (listed.join() !== names.join()) fail(`${rel(dataFile)} is out of step with ${rel(listFile)}: run npm run icons`);

  // Props and the size union from the source.
  let propsType = null;
  let sizeValues = null;
  let variantValues = null;
  let defaults = new Map();
  const visit = (n) => {
    if (ts.isTypeAliasDeclaration(n) && n.name.text === propsTypeName) propsType = n.type;
    if (ts.isTypeAliasDeclaration(n) && n.name.text === "IconSize" && ts.isUnionTypeNode(n.type)) {
      sizeValues = n.type.types.map((t) => (ts.isLiteralTypeNode(t) && ts.isNumericLiteral(t.literal) ? Number(t.literal.text) : fail(`${source}: IconSize must be a union of numbers`)));
    }
    if (ts.isTypeAliasDeclaration(n) && n.name.text === "IconVariant" && ts.isUnionTypeNode(n.type)) {
      variantValues = n.type.types.map((t) => (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal) ? t.literal.text : fail(`${source}: IconVariant must be a union of strings`)));
    }
    if (ts.isFunctionDeclaration(n) && n.name?.text === meta.name && n.parameters[0] && ts.isObjectBindingPattern(n.parameters[0].name)) {
      for (const el of n.parameters[0].name.elements) {
        const key = (el.propertyName ?? el.name).getText(sf).replace(/^"|"$/g, "");
        if (el.initializer) defaults.set(key, literalValue(el.initializer, sf));
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (!propsType || !ts.isTypeLiteralNode(propsType)) fail(`${source}: type ${propsTypeName} must be an object type`);
  if (!sizeValues) fail(`${source}: type IconSize not found`);
  if (!variantValues) fail(`${source}: type IconVariant not found`);
  const props = propsType.members.filter(ts.isPropertySignature).map((m) => {
    const name = m.name.getText(sf).replace(/^"|"$/g, "");
    const typeText = m.type.getText(sf);
    const doc = ts.getJSDocCommentsAndTags(m).map((d) => (typeof d.comment === "string" ? d.comment : "")).join(" ").trim();
    const values = typeText === "IconName" ? names : typeText === "IconSize" ? sizeValues : typeText === "IconVariant" ? variantValues : null;
    return {
      name,
      type: typeText === "IconSize" ? sizeValues.join(" | ") : typeText === "IconVariant" ? variantValues.map((v) => `"${v}"`).join(" | ") : typeText,
      ...(values ? { values } : {}),
      default: defaults.has(name) ? defaults.get(name) : null,
      required: !m.questionToken,
      description: doc,
    };
  });

  // Sizes: one per IconSize value, each with its token and the stroke it draws.
  const same = (a, b, what) => {
    const missing = a.filter((x) => !b.includes(x));
    const extra = b.filter((x) => !a.includes(x));
    if (missing.length || extra.length) fail(`${rel(metaFile)} ${what} out of step with ${source}: missing [${missing.join(", ")}], not in code [${extra.join(", ")}]`);
  };
  same(sizeValues.map(String), Object.keys(meta.sizes), "sizes");
  if (!text.includes("strokeWidth={1.5}")) fail(`${source}: the <svg> must draw strokeWidth={1.5}`);
  const sizes = sizeValues.map((v) => {
    if (!text.includes(`size-icon-${v}`)) fail(`${source}: size ${v} does not use the size-icon-${v} class (token icon-${v})`);
    const tok = sizeRef(`icon-${v}`);
    if (parseFloat(tok.value) !== v) fail(`tokens.json: icon-${v} is ${tok.value}, not ${v}px`);
    return { name: v, default: defaults.get("size") === v, use: meta.sizes[String(v)].use, box: tok, strokeWidthPx: Number(((meta.stroke.width * v) / meta.stroke.grid).toFixed(3)) };
  });

  // Styles: one per IconVariant value, each with its use; the names that draw linear in bulk.
  same(variantValues, Object.keys(meta.variants), "variants");
  const fallbackNames = [...(/ICON_BULK_FALLBACKS = \[([\s\S]*?)\] as const/.exec(dataText)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const listedFallbacks = list.icons.filter((i) => i.bulk?.fallback).map((i) => i.name).sort();
  if (listedFallbacks.join() !== fallbackNames.join()) fail(`${rel(dataFile)} bulk fallbacks are out of step with ${rel(listFile)}: run npm run icons`);
  const variants = variantValues.map((v) => ({ name: v, default: defaults.get("variant") === v, ...meta.variants[v] }));
  const bulkFallbacks = list.icons.filter((i) => i.bulk?.fallback).sort((a, b) => a.name.localeCompare(b.name)).map((i) => ({ name: i.name, draws: "linear", reason: i.bulk.reason }));
  // The names whose bold variant draws the bulk or the linear icon.
  const boldOnDisk = [...(/ICON_BOLD_FALLBACKS = \{([\s\S]*?)\} as const/.exec(dataText)?.[1] ?? "").matchAll(/"([^"]+)": "([^"]+)"/g)].map((m) => `${m[1]}:${m[2]}`);
  const boldListed = list.icons.filter((i) => i.bold?.fallback).sort((a, b) => a.name.localeCompare(b.name));
  if (boldListed.map((i) => `${i.name}:${i.bold.fallback}`).join() !== boldOnDisk.join()) fail(`${rel(dataFile)} bold fallbacks are out of step with ${rel(listFile)}: run npm run icons`);
  const boldFallbacks = boldListed.map((i) => ({ name: i.name, draws: i.bold.fallback, reason: i.bold.reason }));

  // Aliases must point at real names, and never shadow one (nor an icon-list alias).
  for (const [alias, target] of Object.entries(meta.nameAliases)) {
    if (alias in (list.aliases ?? {})) fail(`${rel(metaFile)}: nameAlias ${alias} is already an alias in ${rel(listFile)}`);
    if (!names.includes(target)) fail(`${rel(metaFile)}: alias ${alias} -> ${target}: no such icon`);
    if (names.includes(alias)) fail(`${rel(metaFile)}: alias ${alias} is itself an icon name`);
  }

  const categories = Object.entries(list.categories).map(([cid, title]) => ({ id: cid, title, names: list.icons.filter((i) => i.category === cid).map((i) => i.name).sort() }));
  const figma = list.icons.filter((i) => i.figma).map((i) => ({ figmaSet: i.figma, name: i.name })).sort((a, b) => a.figmaSet.localeCompare(b.figmaSet) || a.name.localeCompare(b.name));

  return {
    name: meta.name,
    id,
    status: meta.status,
    summary: meta.summary,
    group: meta.group,
    page: meta.page ?? null,
    generated: {
      by: "docs/scripts/build-specs.mjs",
      from: [rel(file), rel(dataFile), rel(listFile), "tokens/tokens.json", rel(metaFile)],
      regenerate: "cd docs && npm run icons && npm run specs",
      note: "Generated file. Do not edit by hand; change the sources and regenerate.",
    },
    import: {
      statement: `import { ${meta.name} } from "${meta.importPath}";`,
      path: meta.importPath,
      registry: [`docs/${source}`, `docs/${data}`],
      howToInstall: `Copy docs/${source} and docs/${data} to components/ui/ unchanged.`,
      dependencies: meta.dependencies,
    },
    element: "svg",
    props,
    sizes,
    variants,
    bulkFallbacks,
    boldFallbacks,
    stroke: meta.stroke,
    colour: { ...meta.colour, tokens: [colourRef("icon-default"), colourRef("icon-strong"), colourRef("icon-brand")] },
    names,
    categories,
    statusNames: Object.entries(list.statusNames ?? {}).filter(([k]) => !k.startsWith("$")).map(([name, means]) => ({ name, means })),
    aliases: Object.entries(list.aliases ?? {}).filter(([k]) => !k.startsWith("$")).map(([alias, use]) => ({ alias, use, note: "Draws the same icon as its target so old code still works; npm run lint:usage flags it (icon-alias). Write the target name." })),
    nameAliases: meta.nameAliases,
    valueAliases: meta.valueAliases ?? {},
    figma,
    states: [],
    setsAttributes: ["viewBox", "fill", "stroke", "aria-hidden", "role", "focusable", "data-icon", "data-variant"],
    accessibility: meta.accessibility,
    related: meta.related.map((r) => ({ ...r, available: existsSync(path.join(DOCS, "registry", "ui", `${r.id}.tsx`)) })),
    licence: {
      source: "Iconsax free icons, linear, bulk and bold styles (https://iconsax.io)",
      terms: list.pack.licence,
      rule: "Integrated into the Icon component only. Never copy the icons out as SVG files, publish them as a set or offer them for download. See ICONS-LICENSE.md.",
    },
  };
}

// ---- DESIGN.md Components table ---------------------------------------------------------------
// Generated between the markers from the meta files, so a new component appears without anyone
// editing DESIGN.md. Planned components (scripts/spec-meta/_planned.json) that have no meta file
// yet are listed as "not in the system yet".
const DESIGN = path.join(ROOT, "DESIGN.md");
const START = "<!-- components:start (generated by npm run specs from docs/scripts/spec-meta/*.json; do not edit by hand) -->";
const END = "<!-- components:end -->";
function componentsBlock(comps) {
  const rows = comps
    .filter((c) => c.meta.status !== "draft")
    .sort((a, b) => (a.meta.group === "foundations") - (b.meta.group === "foundations") || (a.meta.title ?? a.meta.name).localeCompare(b.meta.title ?? b.meta.name))
    .map((c) => {
      const code = c.build ? [`docs/${c.source}`, `docs/${c.data}`] : [`docs/${c.source}`];
      return `| ${c.meta.title ?? c.meta.name} | ${c.meta.group} | [specs/${c.id}.md](specs/${c.id}.md) | [specs/${c.id}.spec.json](specs/${c.id}.spec.json) | ${code.map((x) => `\`${x}\``).join(" + ")} |`;
    });
  const drafts = comps.filter((c) => c.meta.status === "draft").map((c) => c.meta.title ?? c.meta.name);
  const plannedFile = path.join(META_DIR, "_planned.json");
  const planned = existsSync(plannedFile) ? JSON.parse(readFileSync(plannedFile, "utf8")).planned : [];
  const have = new Set(comps.flatMap((c) => [c.meta.name.toLowerCase(), (c.meta.title ?? "").toLowerCase()]));
  const missing = planned.filter((n) => !have.has(n.toLowerCase()));
  return [
    START,
    "| Component | Group | Rules for agents | Machine spec | Code to copy |",
    "|---|---|---|---|---|",
    ...rows,
    "",
    ...(drafts.length ? [`Draft, not for products until approved: ${drafts.join(", ")}.`, ""] : []),
    `Not in the system: ${missing.length ? missing.join(", ") : "none"}. Report the need; do not build them.`,
    END,
  ].join("\n");
}
function designWithBlock(comps) {
  const text = readFileSync(DESIGN, "utf8");
  const i = text.indexOf(START.slice(0, 25));
  const j = text.indexOf(END);
  if (i < 0 || j < 0) fail(`DESIGN.md: the components:start / components:end markers are missing`);
  return text.slice(0, i) + componentsBlock(comps) + text.slice(j + END.length);
}

// ---- Main ------------------------------------------------------------------------------------
const COMPONENTS = discover();
const react = reactInterfaces();
let stale = 0;
if (!CHECK) mkdirSync(OUT_DIR, { recursive: true });
const outputs = COMPONENTS.map((comp) => [path.join(OUT_DIR, `${comp.id}.spec.json`), JSON.stringify(comp.build ? comp.build(comp) : build(comp, react), null, 2) + "\n", comp.source]);
outputs.push([DESIGN, designWithBlock(COMPONENTS), "scripts/spec-meta/*.json"]);
for (const [out, json, source] of outputs) {
  if (CHECK) {
    const current = existsSync(out) ? readFileSync(out, "utf8") : "";
    if (current === json) {
      console.log(`ok     ${rel(out)} is up to date`);
      continue;
    }
    stale++;
    const a = current.split("\n");
    const b = json.split("\n");
    const i = a.findIndex((line, k) => line !== b[k]);
    console.error(`STALE  ${rel(out)} differs from ${source} / tokens.json (first difference at line ${i + 1})`);
    console.error(`       on disk:   ${(a[i] ?? "<missing>").trim()}`);
    console.error(`       generated: ${(b[i] ?? "<missing>").trim()}`);
  } else {
    writeFileSync(out, json);
    console.log(`Wrote ${rel(out)}`);
  }
}
// A spec whose meta file is gone (a removed component) is stale too.
const known = new Set(COMPONENTS.map((c) => `${c.id}.spec.json`));
for (const f of readdirSync(OUT_DIR).filter((f) => f.endsWith(".spec.json") && !known.has(f))) {
  if (!CHECK) {
    unlinkSync(path.join(OUT_DIR, f));
    console.log(`Removed specs/${f} (no scripts/spec-meta/${f.replace(".spec.json", ".json")})`);
    continue;
  }
  stale++;
  console.error(`STALE  specs/${f} has no scripts/spec-meta/${f.replace(".spec.json", ".json")}: run npm run specs (or npm run remove:component)`);
}
if (stale) {
  console.error(`\n${stale} spec(s) out of date. Run: npm run specs (from docs/), review the diff, commit it with the code change.`);
  process.exit(1);
}
