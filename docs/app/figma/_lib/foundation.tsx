/**
 * The parts every foundation's Figma page shares, on top of the frame chrome in frames.tsx: the
 * page's plan (a DocSpec with its own frames), the specimens drawn with a real token (each named
 * "<token> swatch", "<token> card", "<style> sample", "<token> bar" or "<token> corner", so the
 * binding script in Figma finds it and binds it to its variable or style), and the blocks that
 * show DESIGN.md's rules, role tables and Do / Don't pairs. Flex only, preset classes only; a
 * specimen reads its token through var(), as the docs' own specimens do.
 */
import type * as React from "react";
import { Icon } from "@/registry/ui/icon";
import { Block, COL, CodeBlock, Fill, ROW, rows, type DocSpec } from "./frames";
import { type DesignPair, type DesignSection, type DesignTable } from "./site";

/* ---------- the page's plan ---------- */

export type FoundationFrame = { slug: string; title: string; tag: string };

/** A foundation as the frame chrome reads it: its name, its page on the site and its frames, numbered 01, 02 … */
export function foundationSpec(id: string, name: string, page: string, frames: FoundationFrame[]): DocSpec {
  return {
    name,
    title: name,
    id,
    status: "",
    summary: "",
    group: "foundations",
    page,
    import: { statement: "", registry: "", howToInstall: "", dependencies: [] },
    props: [],
    parts: [],
    variants: [],
    sizes: [],
    states: [],
    slots: [],
    sharedTokens: [],
    accessibility: [],
    related: [],
    frames: frames.map((f, i) => ({ ...f, n: String(i + 1).padStart(2, "0") })),
  };
}

const v = (token: string) => `var(--rssb-${token})`;

/* ---------- specimens: each named so the binding script finds it ---------- */

/** A colour token's fill. Named "<token> swatch": bound to the token's variable in Figma. */
export function ColourSwatch({ token, className = "h-64 w-full rounded-lg" }: { token: string; className?: string }) {
  return <span role="img" aria-label={`${token} swatch`} className={`block shrink-0 border border-solid border-default ${className}`} style={{ backgroundColor: v(token) }} />;
}

/** A gradient token. Named "<token> swatch": given its paint style in Figma. */
export function GradientSwatch({ token, className = "h-96 w-full rounded-lg" }: { token: string; className?: string }) {
  return <span role="img" aria-label={`${token} swatch`} className={`block shrink-0 border border-solid border-default ${className}`} style={{ backgroundImage: v(token) }} />;
}

/** A shadow token on a surface card. Named "<token> card": given its effect style in Figma. */
export function ShadowCard({ token, className = "h-96 w-full rounded-lg" }: { token: string; className?: string }) {
  return <span role="img" aria-label={`${token} card`} className={`block shrink-0 bg-surface ${className}`} style={{ boxShadow: v(token) }} />;
}

/** Text set in a type token. Named "<style> sample": given its text style in Figma. */
export function TextSample({ style, family = "sans", children, className = "text-primary" }: { style: string; family?: string; children: React.ReactNode; className?: string }) {
  const p = (part: string) => v(`type-${style}-${part}`);
  return (
    <div role="group" aria-label={`${style} sample`} className="flex min-w-0">
      <p className={`m-0 min-w-0 ${className}`} style={{ fontFamily: v(`font-${family}`), fontSize: p("size"), lineHeight: p("line-height"), fontWeight: p("weight") }}>
        {children}
      </p>
    </div>
  );
}

/** A size token drawn as a bar as long as the token. Named "<token> bar": its width is bound in Figma. */
export function SizeBar({ token, className = "h-16 bg-primary" }: { token: string; className?: string }) {
  return <span role="img" aria-label={`${token} bar`} className={`block shrink-0 ${className}`} style={{ width: v(token) }} />;
}

/** A radius token on a square. Named "<token> corner": its corner radii are bound in Figma. */
export function RadiusCorner({ token, className = "size-avatar-64" }: { token: string; className?: string }) {
  return <span role="img" aria-label={`${token} corner`} className={`block shrink-0 border border-solid border-primary bg-primary-subtle ${className}`} style={{ borderRadius: v(token) }} />;
}

/* ---------- text pieces ---------- */

/** A token name or value, quiet and in the code face. */
export function Mono({ children, className = "text-primary" }: { children: React.ReactNode; className?: string }) {
  return <span className={`font-mono text-label-sm ${className}`}>{children}</span>;
}

/** A line as tall as body text (24), so a code-face name sits level with the words beside it in a row. */
export function Line({ children }: { children: React.ReactNode }) {
  return <span className="flex min-h-24 items-center gap-8">{children}</span>;
}

/** A short paragraph in the secondary colour. */
export function Para({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`m-0 text-content-regular text-secondary ${className}`}>{children}</p>;
}

/* ---------- tables built from flex rows ---------- */

export type Column = { title: string; className: string };

/** A table as rows of flex cells parted by hairlines: a quiet header, then one row per item. */
export function Rows<T>({ columns, items, cell, rowKey }: { columns: Column[]; items: T[]; cell: (item: T, column: number) => React.ReactNode; rowKey: (item: T) => string }) {
  return (
    <div className="flex flex-col">
      <div className="flex gap-24 pb-12">
        {columns.map((c) => (
          <span key={c.title} className={`${c.className} text-caption-medium text-secondary`}>
            {c.title}
          </span>
        ))}
      </div>
      {items.map((item) => (
        <div key={rowKey(item)} className="flex items-start gap-24 border-t border-solid border-default py-16">
          {columns.map((c, i) => (
            <div key={c.title} className={`${c.className} flex min-w-0 flex-col gap-4 text-content-regular text-secondary`}>
              {cell(item, i)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- token rows: name, value and use beside the token drawn ---------- */

export type TokenItem = { name: string; value: string; usage: string };

/** One row per token: its name, value and use on the left (usage notes keep their code spans), and the
    token drawn on the right (a bar, a corner, a card) when there is one. */
export function TokenRows({ items, visual }: { items: TokenItem[]; visual?: (t: TokenItem) => React.ReactNode }) {
  return (
    <div className="flex flex-col">
      {items.map((t) => (
        <div key={t.name} className="flex items-start gap-48 border-t border-solid border-default py-24">
          <div className="flex w-[calc(var(--rssb-space-64)_*_5)] shrink-0 flex-col gap-4">
            <Mono>{t.name}</Mono>
            <Mono className="text-muted">{t.value}</Mono>
            <MdText md={t.usage} className="text-caption-regular text-secondary" />
          </div>
          {visual ? <div className="flex min-h-24 min-w-0 flex-1 items-center">{visual(t)}</div> : null}
        </div>
      ))}
    </div>
  );
}

/* ---------- DESIGN.md: rules, role tables, Do / Don't ---------- */

/** Numbered rules, two to a row. */
export function RuleList({ rules }: { rules: string[] }) {
  return (
    <div className="flex flex-col gap-40">
      {rows(rules.map((r, i) => ({ r, i })), 2).map((line) => (
        <ol key={line[0].i} className={`m-0 ${ROW} list-none p-0`}>
          {line.map(({ r, i }) => (
            <li key={r} value={i + 1} className={`${COL} flex gap-16`}>
              <span className="w-24 shrink-0 text-caption-regular text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-content-regular text-secondary">{r}</span>
            </li>
          ))}
          <Fill count={2 - line.length} />
        </ol>
      ))}
    </div>
  );
}

/** A markdown cell or line as people read it: its code spans in the code face, the rest in words. */
export function MdText({ md, className = "text-content-regular text-secondary" }: { md: string; className?: string }) {
  const parts = md.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").split(/`([^`]+)`/);
  return (
    <span className={className}>
      {parts.map((p, i) => (i % 2 ? <Mono key={i}>{p}</Mono> : p))}
    </span>
  );
}

/** A DESIGN.md table: the first column a fixed width, each cell with its code spans in the code face. */
export function RoleTable({ table }: { table: DesignTable }) {
  const first = "w-[calc(var(--rssb-space-64)_*_8)] shrink-0";
  return <Rows columns={table.head.map((title, i) => ({ title, className: i === 0 ? first : "min-w-0 flex-1" }))} items={table.rows} rowKey={(r) => r.join("|")} cell={(r, i) => <MdText md={r[i]} />} />;
}

/** One side of a Do / Don't pair: the code on a quiet stage with a verdict bar, then the verdict. */
function CodeVerdict({ kind, code }: { kind: "dont" | "do"; code: string }) {
  return (
    <div className={`${COL} flex flex-col gap-16`}>
      <div className="flex flex-col overflow-hidden rounded-xl bg-subtle">
        <pre className="m-0 flex min-h-[calc(var(--rssb-space-64)_*_2)] items-center whitespace-pre-wrap break-words p-32 font-mono text-caption-regular text-primary">{code}</pre>
        <span aria-hidden="true" className={`h-4 w-full ${kind === "dont" ? "bg-error" : "bg-success"}`} />
      </div>
      {kind === "dont" ? (
        <span className="flex items-center gap-8 text-content-accent text-error">
          <Icon name="close-circle" size={20} variant="bold" />
          Don&apos;t
        </span>
      ) : (
        <span className="flex items-center gap-8 text-content-accent text-success">
          <Icon name="tick-circle" size={20} variant="bold" />
          Do
        </span>
      )}
    </div>
  );
}

/** DESIGN.md's Do / Don't pairs: the mistake on the left, the right way beside it. */
export function PairList({ pairs }: { pairs: DesignPair[] }) {
  return (
    <div className="flex flex-col gap-40">
      {pairs.map((p) => (
        <div key={p.do} className={ROW}>
          {p.dont ? <CodeVerdict kind="dont" code={p.dont} /> : null}
          <CodeVerdict kind="do" code={p.do} />
          <Fill count={p.dont ? 0 : 1} />
        </div>
      ))}
    </div>
  );
}

/** A foundation's rules from DESIGN.md: the role tables, the rules and the Do / Don't pairs, then the site's code sample. */
export function DesignBlocks({ design, tableTitles = [], code }: { design: DesignSection; tableTitles?: string[]; code?: { title: string; lead?: string; code: string }[] }) {
  return (
    <>
      {design.tables.map((t, i) => (
        <Block key={t.head.join("|")} title={tableTitles[i] ?? "Which token for which job"}>
          <RoleTable table={t} />
        </Block>
      ))}
      {design.rules.length ? (
        <Block title="The rules" lead={`${design.rules.length} ${design.rules.length === 1 ? "rule" : "rules"} from the RSSB design rules.`}>
          <RuleList rules={design.rules} />
        </Block>
      ) : null}
      {design.pairs.length ? (
        <Block title="Don't and do" lead="Each mistake beside the right way to write it.">
          <PairList pairs={design.pairs} />
        </Block>
      ) : null}
      {code?.map((c) => (
        <Block key={c.title} title={c.title} lead={c.lead}>
          <CodeBlock code={c.code} />
        </Block>
      ))}
    </>
  );
}
