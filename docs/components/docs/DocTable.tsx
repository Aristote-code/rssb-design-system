import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * AlignUI props-table chrome (docs-patterns.md §6 Props table), shared by every
 * docs table: props, inherited props, size spec, light/dark mapping, scales.
 * - Wrapper: radius 8, 1px border, scrolls horizontally (focusable region). Relative, so
 *   sr-only cells (position: absolute) are clipped by it and never widen the page.
 * - th: 16/24/500 (14/20 below 768), padding 8/24 (6/16 below 768), no fill.
 * - td: inner padding 22/24 (16/16 below 768). Cell borders 1px.
 * - Table min-width 640 (--size-table-min) so narrow screens scroll, not squash.
 */

export type Column = { label: string; /** CSS width, e.g. "20%". */ width?: string };
export type Row = { key: string; cells: ReactNode[] };

export function DocTable({
  caption,
  columns,
  rows,
  className,
}: {
  caption: string;
  columns: Column[];
  rows: Row[];
  className?: string;
}) {
  const th = "border-b border-border bg-bg-subtle px-16 py-8 text-left text-xs font-semibold text-text";
  return (
    <div role="region" aria-label={caption} tabIndex={0} className={cn("relative mt-24 overflow-x-auto rounded-docs-sm border border-border", className)}>
      <table className="w-full min-w-table-min border-collapse">
        <caption className="sr-only">{caption}</caption>
        <colgroup>
          {columns.map((c) => (
            <col key={c.label} style={c.width ? { width: c.width } : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={c.label} scope="col" className={cn(th, i < columns.length - 1 && "border-r")}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => {
            const td = cn("align-middle border-border", ri < rows.length - 1 && "border-b");
            return (
              <tr key={r.key}>
                {r.cells.map((cell, ci) => {
                  const last = ci === r.cells.length - 1;
                  const inner = <div className="px-16 py-12">{cell}</div>;
                  return ci === 0 ? (
                    <th key={ci} scope="row" className={cn(td, !last && "border-r", "text-left font-regular")}>
                      {inner}
                    </th>
                  ) : (
                    <td key={ci} className={cn(td, !last && "border-r")}>
                      {inner}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** AlignUI code chip: mono 12/16 (14/20 from 768) 500, radius 6, muted fill, inset ring, 28 tall. */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code
      className={cn(
        "inline-flex h-28 items-center gap-6 whitespace-nowrap rounded-xs bg-bg-muted px-8 font-mono text-xs font-medium text-text-strong ring-1 ring-inset ring-border md:text-sm",
        className,
      )}
    >
      {children}
    </code>
  );
}

/** Several chips separated by AlignUI's thin vertical dividers (type unions, y / x pairs). */
export function ChipList({ items }: { items: ReactNode[] }) {
  return (
    <div className="flex flex-wrap items-center gap-8">
      {items.map((t, j) => (
        <Fragment key={j}>
          {j > 0 && <span aria-hidden="true" className="h-16 w-1 bg-border-strong" />}
          {typeof t === "string" ? <Chip>{t}</Chip> : t}
        </Fragment>
      ))}
    </div>
  );
}

/** Body text inside a table cell: 14/20 below 768, 16/24 from 768, body colour. */
export function CellText({ children }: { children: ReactNode }) {
  return <div className="text-sm tracking-label text-text md:text-md md:tracking-body">{children}</div>;
}
