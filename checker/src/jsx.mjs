// Small helpers over the TypeScript AST of a TSX file: tags, attributes, text, ancestors, imports.
import { ts } from "./paths.mjs";

export function parse(text, file) {
  const T = ts();
  const kind = /\.tsx$|\.jsx$/.test(file) ? T.ScriptKind.TSX : /\.ts$/.test(file) ? T.ScriptKind.TS : T.ScriptKind.TSX;
  return T.createSourceFile(file, text, T.ScriptTarget.Latest, true, kind);
}

export const isElement = (n) => {
  const T = ts();
  return T.isJsxElement(n) || T.isJsxSelfClosingElement(n);
};
/** The opening (or self-closing) element of a JsxElement / JsxSelfClosingElement. */
export const opening = (n) => (ts().isJsxElement(n) ? n.openingElement : n);
export const tagName = (n, sf) => opening(n).tagName.getText(sf);
export const isIntrinsic = (tag) => /^[a-z]/.test(tag);

/** Attributes of an element as a Map name -> { node, value (string | true | null for expressions), expr }. */
export function attrs(n, sf) {
  const T = ts();
  const out = new Map();
  for (const a of opening(n).attributes.properties) {
    if (!T.isJsxAttribute(a)) continue;
    const name = a.name.getText(sf);
    let value = true;
    let expr = null;
    if (a.initializer) {
      if (T.isStringLiteral(a.initializer)) value = a.initializer.text;
      else if (T.isJsxExpression(a.initializer)) {
        expr = a.initializer.expression ?? null;
        if (expr && T.isStringLiteralLike(expr)) value = expr.text;
        else if (expr && expr.kind === T.SyntaxKind.FalseKeyword) value = false;
        else if (expr && expr.kind === T.SyntaxKind.TrueKeyword) value = true;
        else if (expr && T.isNumericLiteral(expr)) value = Number(expr.text);
        else value = null;
      }
    }
    out.set(name, { node: a, value, expr });
  }
  return out;
}
export const hasSpread = (n) => opening(n).attributes.properties.some((a) => ts().isJsxSpreadAttribute(a));

/** The visible text of an element: its JSX text and string literal children, joined. */
export function textOf(n, sf) {
  const T = ts();
  let out = "";
  const walk = (x) => {
    if (T.isJsxText(x)) out += x.text;
    else if (T.isJsxExpression(x) && x.expression && T.isStringLiteralLike(x.expression)) out += x.expression.text;
    else if (T.isJsxElement(x) || T.isJsxFragment(x)) x.children.forEach(walk);
  };
  if (T.isJsxElement(n)) n.children.forEach(walk);
  return out.replace(/\s+/g, " ").trim();
}
/** Does the element have any child that is not whitespace (text, element or expression)? */
export function hasContent(n) {
  const T = ts();
  if (!T.isJsxElement(n)) return false;
  return n.children.some((c) => (T.isJsxText(c) ? c.text.trim() !== "" : T.isJsxExpression(c) ? !!c.expression : true));
}

/** JSX element ancestors of a node, nearest first, as [{ node, tag }]. */
export function ancestors(node, sf) {
  const out = [];
  let p = node.parent;
  while (p) {
    if (isElement(p)) out.push({ node: p, tag: tagName(p, sf) });
    p = p.parent;
  }
  return out;
}

/** Every JSX element under `root` (depth first). */
export function elements(root) {
  const out = [];
  const visit = (x) => {
    if (isElement(x)) out.push(x);
    ts().forEachChild(x, visit);
  };
  visit(root);
  return out;
}

/** Local name -> module path, for every import of the file. */
export function imports(sf) {
  const T = ts();
  const map = new Map();
  for (const st of sf.statements) {
    if (!T.isImportDeclaration(st) || !st.importClause) continue;
    const mod = st.moduleSpecifier.text;
    const c = st.importClause;
    if (c.name) map.set(c.name.text, { module: mod, imported: "default", node: st });
    if (c.namedBindings && T.isNamedImports(c.namedBindings)) for (const el of c.namedBindings.elements) map.set(el.name.text, { module: mod, imported: (el.propertyName ?? el.name).text, node: st });
  }
  return map;
}

/** The nearest top-level function-like the node sits in (a component), or the source file. */
export function viewRoot(node, sf) {
  const T = ts();
  let fn = null;
  let p = node.parent;
  while (p && p !== sf) {
    if (T.isFunctionDeclaration(p) || T.isArrowFunction(p) || T.isFunctionExpression(p)) fn = p;
    p = p.parent;
  }
  return fn ?? sf;
}

/** Is the node inside the callback of an array .map(...)? */
export function inMapCallback(node, stopAt) {
  const T = ts();
  let p = node.parent;
  while (p && p !== stopAt) {
    if ((T.isArrowFunction(p) || T.isFunctionExpression(p)) && p.parent && T.isCallExpression(p.parent) && /\.(map|flatMap)$/.test(p.parent.expression.getText())) return true;
    p = p.parent;
  }
  return false;
}

/** The branch path of a node: [[conditionalNode or ifStatement, "t" | "f"], ...], to tell exclusive branches apart. */
export function branches(node, stopAt) {
  const T = ts();
  const out = [];
  let child = node;
  let p = node.parent;
  while (p && p !== stopAt) {
    if (T.isConditionalExpression(p)) {
      if (p.whenTrue === child) out.push([p, "t"]);
      else if (p.whenFalse === child) out.push([p, "f"]);
    }
    // if / else if / else: the views a component builds in statements are exclusive too.
    if (T.isIfStatement(p)) {
      if (p.thenStatement === child) out.push([p, "t"]);
      else if (p.elseStatement === child) out.push([p, "f"]);
    }
    child = p;
    p = p.parent;
  }
  return out;
}
export const exclusive = (a, b) => a.some(([n, side]) => b.some(([m, s]) => m === n && s !== side));

/** Every class-list string in the file: className / class attributes and cn()/clsx()/cva() arguments. */
export function classStrings(sf) {
  const T = ts();
  const CALLS = new Set(["cn", "clsx", "classNames", "cx", "cva", "twMerge", "twJoin"]);
  const out = [];
  const inClass = (node) => {
    let n = node;
    for (let i = 0; i < 12 && n.parent; i++) {
      const p = n.parent;
      if (T.isJsxAttribute(p)) return ["className", "class"].includes(p.name.getText(sf)) ? p : null;
      if (T.isCallExpression(p)) return n !== p.expression && CALLS.has(p.expression.getText(sf)) ? p : null;
      if (T.isVariableDeclaration(p)) return /class(Name|es)?$/i.test(p.name.getText(sf)) ? p : null;
      if (!(T.isConditionalExpression(p) || T.isBinaryExpression(p) || T.isParenthesizedExpression(p) || T.isArrayLiteralExpression(p) || T.isPropertyAssignment(p) || T.isObjectLiteralExpression(p) || T.isTemplateExpression(p) || T.isTemplateSpan(p) || T.isJsxExpression(p) || T.isAsExpression(p))) return null;
      n = p;
    }
    return null;
  };
  const visit = (node) => {
    if (T.isStringLiteral(node) || T.isNoSubstitutionTemplateLiteral(node) || T.isTemplateHead(node) || T.isTemplateMiddle(node) || T.isTemplateTail(node)) {
      const owner = inClass(node);
      if (owner) {
        const start = node.getStart(sf);
        const raw = sf.text.slice(start, node.getEnd());
        // owner element: the JSX element that carries the className (when it is an attribute)
        let el = null;
        if (T.isJsxAttribute(owner)) el = owner.parent.parent; // JsxAttributes -> opening/self-closing
        if (el && T.isJsxOpeningElement(el)) el = el.parent;
        out.push({ node, start, raw, element: el });
      }
    }
    T.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/** Split a class list into tokens with their absolute index. */
export function classTokens(raw, start) {
  const out = [];
  for (const m of raw.matchAll(/[^\s"'`{}]+/g)) {
    if (m[0].includes("${")) continue;
    const variants = [];
    let depth = 0;
    let cur = "";
    for (const ch of m[0]) {
      if (ch === "[") depth++;
      if (ch === "]") depth--;
      if (ch === ":" && depth === 0) {
        variants.push(cur);
        cur = "";
      } else cur += ch;
    }
    out.push({ token: m[0], util: cur.replace(/^!/, ""), variants, index: start + m.index });
  }
  return out;
}

export function lineAt(text, index) {
  let n = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}
