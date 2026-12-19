/**
 * Markdown from a docs page's own React element tree.
 *
 * The .md twin of a page is not written by hand and not scraped from HTML: the
 * route handler calls the page component (a server component) and walks the
 * element tree it returns. Server components are expanded by calling them, so
 * every heading, paragraph, table and code block comes from the same code and
 * data as the HTML page. Client components cannot run on the server, so each one
 * that carries content (previews, install tabs, token grid) has a handler
 * here that reads the same props the page passes it. Live demos are skipped:
 * their code is printed instead. Server only.
 */
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { Callout } from "@/components/docs/Callout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { ComponentPreview } from "@/components/docs/ComponentPreview";
import { CopyButton } from "@/components/docs/CopyButton";
import { ChipList, DocTable, type Column, type Row } from "@/components/docs/DocTable";
import { DocPage } from "@/components/docs/DocPage";
import { IconGrid, type IconEntry } from "@/components/docs/IconGrid";
import { InheritedProps } from "@/components/docs/InheritedProps";
import { LoadingDemo } from "@/components/docs/LoadingDemo";
import { MobileToc, Rail } from "@/components/docs/OnThisPage";
import { PackageTabs } from "@/components/docs/PackageTabs";
import { PageMarkdownActions } from "@/components/docs/PageMarkdownActions";
import { PrevNext } from "@/components/docs/PrevNext";
import { PropsTable, type PropRow } from "@/components/docs/PropsTable";
import { SourceBlock } from "@/components/docs/SourceBlock";
import { StatusBadge } from "@/components/docs/StatusBadge";
import { TokenGrid, type Token, type TokenKind } from "@/components/docs/TokenGrid";
import { TypeSpecimens, Typefaces } from "@/components/docs/TypeSpecimens";
import { Footer, PageHeader } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { getFlatNav } from "@/lib/nav-server";
import { statusInfo } from "@/lib/status";
import { cssVar, rssb, type TypeGroup } from "@/lib/rssb";
import { tokenValue, type Theme } from "@/lib/tokens";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export type PageMarkdown = { title: string; summary: string; markdown: string };

type Ctx = { inList?: boolean };
type State = { title?: string; summary?: string };
type Handler = (props: any, ctx: Ctx, st: State) => string[];

const SKIP: Handler = () => [];
const FRAGMENT = Symbol.for("react.fragment");
const CLIENT_REF = Symbol.for("react.client.reference");

/* ---------- text helpers ---------- */

const collapse = (s: string) => s.replace(/\s+/g, " ");

/** Inline code span; widens the fence when the code itself holds backticks. */
function codeSpan(text: string) {
  const t = collapse(text).trim();
  if (!t) return "";
  const runs = t.match(/`+/g) ?? [];
  const n = runs.length ? Math.max(...runs.map((r) => r.length)) + 1 : 1;
  const tick = "`".repeat(n);
  return n > 1 ? `${tick} ${t} ${tick}` : `${tick}${t}${tick}`;
}

/** Fenced code block; the fence is longer than any backtick run inside. */
function fence(code: string, lang = "") {
  const body = code.replace(/\n$/, "");
  const runs = body.match(/`{3,}/g) ?? [];
  const tick = "`".repeat(runs.length ? Math.max(...runs.map((r) => r.length)) + 1 : 3);
  return `${tick}${lang}\n${body}\n${tick}`;
}

/** Plain text of a node, ignoring markup (for code spans and headings). */
function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) {
    const props = node.props as Record<string, unknown>;
    if (props["aria-hidden"] === true || props["aria-hidden"] === "true") return "";
    return textOf(props.children as ReactNode);
  }
  return "";
}

/**
 * Prose text never carries raw HTML into a twin: an element name written in a string (a spec's
 * a11y note "A native <button role="switch">", a prop description "a link: <a>") becomes a code
 * span, so markdown readers show it as code instead of parsing it as a tag.
 */
const TAG_IN_TEXT = /<\/?[A-Za-z][\w.-]*(?:\s[^<>]*)?\/?>|<!--[\s\S]*?-->/g;
function escapeTags(text: string) {
  return text.replace(TAG_IN_TEXT, (m) => codeSpan(m));
}

/** Internal page links point at the page's markdown twin. */
function mdHref(href: string) {
  const [p, hash] = href.split("#");
  if (getFlatNav().some((n) => n.href === p)) return `${p}.md${hash ? `#${hash}` : ""}`;
  return href;
}

/* ---------- element plumbing ---------- */

const BLOCK_TAGS = new Set([
  "div", "section", "main", "article", "header", "footer", "aside", "nav", "figure", "figcaption",
  "p", "ul", "ol", "li", "dl", "table", "pre", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6",
]);
const SKIP_TAGS = new Set(["svg", "script", "style", "button", "input", "colgroup", "caption", "link", "meta"]);

const isClientRef = (type: unknown) => (type as { $$typeof?: symbol } | null)?.$$typeof === CLIENT_REF;

function isHidden(props: Record<string, unknown>) {
  return props["aria-hidden"] === true || props["aria-hidden"] === "true" || props.hidden === true;
}

/** Server component: call it and keep walking. Client reference: walk its children only. */
function expand(el: ReactElement): ReactNode {
  const type = el.type as any;
  const props = el.props as Record<string, unknown>;
  if (isClientRef(type)) return props.children as ReactNode;
  if (typeof type === "function") {
    const out = type(props);
    if (out && typeof (out as Promise<unknown>).then === "function") {
      throw new Error("lib/md/render: async server components are not supported");
    }
    return out as ReactNode;
  }
  if (type?.render) return type.render(props, null); // forwardRef
  if (type?.type) return expand({ ...el, type: type.type } as ReactElement); // memo
  return props.children as ReactNode;
}

function flatten(node: ReactNode, out: ReactNode[] = []): ReactNode[] {
  if (node === null || node === undefined || typeof node === "boolean") return out;
  if (Array.isArray(node)) {
    for (const n of node) flatten(n, out);
    return out;
  }
  if (isValidElement(node) && (node.type as unknown) === FRAGMENT) return flatten((node.props as { children?: ReactNode }).children, out);
  out.push(node);
  return out;
}

/* ---------- inline ---------- */

function inline(node: ReactNode, ctx: Ctx, st: State): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return escapeTags(collapse(String(node)));
  if (Array.isArray(node)) return node.map((n) => inline(n, ctx, st)).join("");
  if (!isValidElement(node)) return "";
  const el = node as ReactElement;
  const props = el.props as Record<string, any>;
  if (isHidden(props)) return "";
  const h = HANDLERS.get(el.type);
  if (h) return ` ${h(props, ctx, st).join(" ")} `;
  if (typeof props.href === "string" && (el.type === "a" || isClientRef(el.type))) {
    const text = collapse(textOf(props.children)).trim();
    if (props.href.startsWith("#")) return text;
    return `[${text}](${mdHref(props.href)})`;
  }
  if (typeof el.type !== "string") return inline(expand(el), ctx, st);
  const tag = el.type;
  if (SKIP_TAGS.has(tag)) return "";
  if (tag === "code" || tag === "kbd") return codeSpan(textOf(props.children));
  if (tag === "strong" || tag === "b") return `**${inline(props.children, ctx, st).trim()}**`;
  if (tag === "em" || tag === "i") return `*${inline(props.children, ctx, st).trim()}*`;
  if (tag === "br") return "; ";
  if (tag === "dl") {
    // Light / Dark value pairs in a table cell: "Light: x; Dark: y".
    const items = flatten(props.children).filter(isValidElement) as ReactElement[];
    const parts: string[] = [];
    for (const it of items) {
      const t = inline((it.props as { children?: ReactNode }).children, ctx, st).trim();
      if (it.type === "dt") parts.push(`${t}:`);
      else parts.push(`${t};`);
    }
    return ` ${parts.join(" ").replace(/;$/, "")} `;
  }
  if (!BLOCK_TAGS.has(tag)) return inline(props.children, ctx, st);
  // A block of elements only (a chip above a hex value) reads as separate words.
  const kids = flatten(props.children);
  const sep = kids.length > 1 && kids.every((k) => isValidElement(k)) ? " " : "";
  return ` ${kids.map((k) => inline(k, ctx, st)).join(sep)} `;
}

const tidy = (s: string) => collapse(s).replace(/ ([,.;:)])/g, "$1").replace(/\( /g, "(").trim();

/* ---------- blocks ---------- */

function blocks(node: ReactNode, ctx: Ctx, st: State): string[] {
  const out: string[] = [];
  let run = "";
  const flush = () => {
    const t = tidy(run);
    if (t) out.push(t);
    run = "";
  };
  for (const child of flatten(node)) {
    if (typeof child === "string" || typeof child === "number") {
      run += escapeTags(String(child));
      continue;
    }
    if (!isValidElement(child)) continue;
    const el = child as ReactElement;
    const props = el.props as Record<string, any>;
    if (isHidden(props)) continue;
    const h = HANDLERS.get(el.type);
    if (h) {
      flush();
      out.push(...h(props, ctx, st));
      continue;
    }
    if (typeof el.type === "string" && !BLOCK_TAGS.has(el.type) && !SKIP_TAGS.has(el.type)) {
      run += inline(el, ctx, st);
      continue;
    }
    if (isClientRef(el.type) && typeof props.href === "string") {
      run += inline(el, ctx, st); // next/link and other link components
      continue;
    }
    flush();
    out.push(...blockElement(el, ctx, st));
  }
  flush();
  return out;
}

function blockElement(el: ReactElement, ctx: Ctx, st: State): string[] {
  const props = el.props as Record<string, any>;
  if (typeof el.type !== "string") return blocks(expand(el), ctx, st);
  const tag = el.type;
  if (SKIP_TAGS.has(tag)) return [];
  // A drawing with a text alternative (spec figures): print the alternative.
  if (props.role === "img" && typeof props["aria-label"] === "string") return [tidy(props["aria-label"])];
  const heading = /^h([1-6])$/.exec(tag);
  if (heading) {
    const text = tidy(inline(props.children, ctx, st));
    if (!text) return [];
    if (ctx.inList) return [text];
    if (tag === "h1" && !st.title) st.title = text;
    return [`${"#".repeat(Number(heading[1]))} ${text}`];
  }
  if (tag === "p" || tag === "figcaption") {
    const t = tidy(inline(props.children, ctx, st));
    return t ? [t] : [];
  }
  if (tag === "ul" || tag === "ol") return list(props.children, tag === "ol", ctx, st);
  if (tag === "pre") return [fence(textOf(props.children))];
  if (tag === "blockquote") return blocks(props.children, ctx, st).map((b) => b.replace(/^/gm, "> "));
  if (tag === "table") return [tidy(inline(props.children, ctx, st))];
  return blocks(props.children, ctx, st);
}

function list(children: ReactNode, ordered: boolean, ctx: Ctx, st: State): string[] {
  const items = flatten(children).filter(isValidElement) as ReactElement[];
  let loose = false;
  const rendered = items.map((li, i) => {
    const marker = ordered ? `${i + 1}. ` : "- ";
    const pad = " ".repeat(marker.length);
    const parts = blocks((li.props as { children?: ReactNode }).children, { ...ctx, inList: true }, st);
    if (parts.length > 1) loose = true;
    return parts
      .map((p, j) => (j === 0 ? marker : pad) + p.replace(/\n/g, `\n${pad}`).replace(/\n +\n/g, "\n\n"))
      .join("\n\n");
  });
  return [rendered.join(loose ? "\n\n" : "\n")];
}

/* ---------- tables ---------- */

const cell = (s: string) => tidy(s).replace(/\|/g, "\\|");

function table(caption: string | undefined, head: string[], rows: string[][]): string[] {
  // Drop columns that are empty on every row (drawn previews, swatches).
  const keep = head.map((_, c) => rows.some((r) => (r[c] ?? "").trim() !== ""));
  const h = head.filter((_, c) => keep[c]);
  const body = rows.map((r) => r.filter((_, c) => keep[c]));
  const lines = [`| ${h.map(cell).join(" | ")} |`, `| ${h.map(() => "---").join(" | ")} |`, ...body.map((r) => `| ${r.map(cell).join(" | ")} |`)];
  return caption ? [`${caption}:`, lines.join("\n")] : [lines.join("\n")];
}

/* ---------- handlers for doc components ---------- */

const WEIGHT: Record<number, string> = { 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold" };
const pxNum = (v: string) => String(parseFloat(v));

const HANDLERS = new Map<unknown, Handler>([
  [DocPage, (p: { children: ReactNode }, ctx, st) => blocks(p.children, ctx, st)],
  [
    PageHeader,
    (p: { title: string; lead?: ReactNode; status?: string }, ctx, st) => {
      st.title = p.title;
      const lead = p.lead ? tidy(inline(p.lead, ctx, st)) : "";
      if (lead) st.summary = lead;
      const status = p.status && p.status !== "approved" ? [`**Status:** ${codeSpan(p.status)}, ${statusInfo(p.status).note}`] : [];
      return [`# ${p.title}`, ...status, ...(lead ? [`> ${lead}`] : [])];
    },
  ],
  // A status is a value, printed as code: `draft`, `approved`.
  [StatusBadge, (p: { status: string }) => [codeSpan(p.status)]],
  [PageMarkdownActions, SKIP],
  [MobileToc, SKIP],
  [Rail, SKIP],
  [PrevNext, SKIP],
  [Footer, SKIP],
  [CopyButton, SKIP],
  [LoadingDemo, SKIP],
  [Button, SKIP],
  // Icons are drawings: never print their SVG. The grid prints names only (ICONS-LICENSE.md).
  [Icon, SKIP],
  [
    IconGrid,
    (p: { icons: IconEntry[]; categories: Record<string, string> }) => [
      `${p.icons.length} icon names, by category. Use one as \`<Icon name="…" />\` (linear, the default, in controls and text), \`<Icon name="…" variant="bulk" />\` (bulk, two-tone: decoration for a standalone icon, in \`text-icon-brand\`) or \`<Icon name="…" variant="bold" />\` (bold, solid: a selected or active state, such as the active tab or a filled star, and solid marks such as the Avatar's fallback person); component \`Icon\` from \`@/components/ui/icon\`. Every name is also in specs/icon.spec.json.`,
      Object.entries(p.categories)
        .map(([id, title]) => {
          const names = p.icons.filter((i) => i.category === id).map((i) => codeSpan(i.name));
          return names.length ? `- **${title}** (${names.length}): ${names.join(", ")}` : "";
        })
        .filter(Boolean)
        .join("\n"),
    ],
  ],
  [VariantMatrix, SKIP],
  [
    Callout,
    (p: { tone?: string; title?: string; children: ReactNode }, ctx, st) => {
      const title = p.title ?? (p.tone === "warning" ? "Warning" : "Note");
      return [`> **${title}:** ${tidy(inline(p.children, ctx, st))}`];
    },
  ],
  // Live demo: print the code it shows in its Code tab, and name the axes of a matrix demo.
  [
    ComponentPreview,
    (p: { code: string; children: ReactNode }) => [
      fence(p.code, "tsx"),
      ...flatten(p.children)
        .filter((c): c is ReactElement => isValidElement(c) && c.type === VariantMatrix)
        .map((m) => {
          const { caption, rows, columns, rowHeader = "Variant" } = m.props as {
            caption: string;
            rows: { label: string }[];
            columns: { label: string }[];
            rowHeader?: string;
          };
          return `${caption}, drawn in the preview: rows (${rowHeader.toLowerCase()}) ${rows.map((r) => r.label).join(", ")}; columns ${columns.map((c) => c.label).join(", ")}.`;
        }),
    ],
  ],
  // A code block keeps its lines (its <pre> draws each line as its own element, which the generic
  // <pre> handler would run together).
  [CodeBlock, (p: { code: string; lang?: string }) => [fence(p.code.replace(/\n$/, ""), p.lang === "tsx" || p.lang === "css" ? p.lang : p.lang === "bash" ? "sh" : "")]],
  [
    SourceBlock,
    (p: { path: string; code: string; lang?: string; from?: string }) =>
      p.from
        ? [`File ${codeSpan(p.path)}: copy ${codeSpan(p.from)} unchanged (generated, ${p.code.replace(/\n$/, "").split("\n").length} lines).`]
        : [`File ${codeSpan(p.path)}:`, fence(p.code, p.lang ?? "tsx")],
  ],
  [
    PackageTabs,
    (p: { commands: Record<string, string> }) => [Object.entries(p.commands).map(([m, c]) => `- ${m}: ${codeSpan(c)}`).join("\n")],
  ],
  [
    InheritedProps,
    (p: { from: string; rows: PropRow[]; note?: ReactNode }, ctx, st) => [
      `Inherited from ${codeSpan(p.from)} (${p.rows.length}):`,
      ...blocks(PropsTable({ rows: p.rows, caption: `Props inherited from ${p.from}` }), ctx, st).slice(1),
      ...(p.note ? [tidy(inline(p.note, ctx, st))] : []),
    ],
  ],
  [
    DocTable,
    (p: { caption: string; columns: Column[]; rows: Row[] }, ctx, st) =>
      table(
        p.caption,
        p.columns.map((c) => c.label),
        p.rows.map((r) => r.cells.map((c) => inline(c, ctx, st))),
      ),
  ],
  [ChipList, (p: { items: ReactNode[] }, ctx, st) => [p.items.map((i) => (typeof i === "string" ? codeSpan(i) : tidy(inline(i, ctx, st)))).join(" | ")]],
  [
    // Client grid that reads computed values in the browser; print both themes from tokens.css.
    TokenGrid,
    (p: { tokens: Token[]; kind: TokenKind; label: string }) => {
      const value = (t: Token, theme: Theme) =>
        p.kind === "text"
          ? `${pxNum(tokenValue(`--text-${t.cssVar}`, theme))}/${pxNum(tokenValue(`--leading-${t.cssVar}`, theme))}`
          : tokenValue(t.cssVar, theme);
      return table(
        p.label,
        ["Token", "CSS variable", "Light", "Dark"],
        p.tokens.map((t) => [codeSpan(t.name), codeSpan(`var(${t.cssVar})`), codeSpan(value(t, "light")), codeSpan(value(t, "dark"))]),
      );
    },
  ],
  [
    TypeSpecimens,
    (p: { group: TypeGroup }) =>
      table(
        `${p.group.name} text styles (font ${codeSpan(`var(${cssVar(`font-${p.group.family}`)})`)})`,
        ["Style", "Size", "Line height", "Weight", "Usage"],
        p.group.styles.map((s) => [
          codeSpan(s.name),
          codeSpan(s.fontSize),
          codeSpan(s.lineHeight),
          `${codeSpan(String(s.fontWeight))} ${WEIGHT[s.fontWeight] ?? ""}`,
          s.usage,
        ]),
      ),
  ],
  [
    Typefaces,
    () => {
      const { fonts, families } = rssb().type;
      return [
        fonts
          .map((f, i) => {
            const fam = i === 0 ? "sans" : "mono";
            const weights = f.weights.map((w) => `${w} ${WEIGHT[w]}`).join(", ");
            return `- **${f.family}** (${codeSpan(`var(${cssVar(`font-${fam}`)})`)}: ${codeSpan(families[fam])}). Weights: ${weights}. ${f.usage} ${f.source}`;
          })
          .join("\n"),
      ];
    },
  ],
]);

/** Render a page component (server component, no props) to markdown. */
export function renderPage(Page: () => ReactNode): PageMarkdown {
  const st: State = {};
  const parts = blocks(Page(), {}, st);
  const title = st.title ?? "";
  // Pages without a lead (Introduction) summarise with their first paragraph.
  const summary = st.summary ?? parts.find((b) => !/^[#>|`\-\d]/.test(b) && !b.startsWith("File ")) ?? "";
  const markdown = `${parts.join("\n\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
  return { title, summary, markdown };
}
