import { isThemed, tokenNames, tokenValue } from "@/lib/tokens";
import { CellText, Chip, DocTable } from "./DocTable";

export type ScaleKind = "space" | "radius" | "shadow" | "plain";
/** One row: display name, the CSS variable that draws it, an optional usage note. */
export type ScaleItem = { name: string; cssVar: string; usage?: string };

function Visual({ kind, cssVar }: { kind: ScaleKind; cssVar: string }) {
  if (kind === "space") {
    // Bar sized by the token itself (capped at the cell for widths such as a dialog's).
    return <span aria-hidden="true" className="block h-16 max-w-full bg-accent" style={{ width: `var(${cssVar})` }} />;
  }
  if (kind === "radius") {
    return (
      <span
        aria-hidden="true"
        className="block h-48 w-48 bg-accent-subtle ring-1 ring-inset ring-accent-border"
        style={{ borderRadius: `var(${cssVar})` }}
      />
    );
  }
  return <span aria-hidden="true" className="my-4 block h-40 w-64 rounded-docs-sm bg-surface" style={{ boxShadow: `var(${cssVar})` }} />;
}

/**
 * A foundation scale drawn row by row in AlignUI's props-table chrome:
 * Token (code chip) | Value | Usage (when given) | Preview (bar, corner or
 * elevation drawn with the token; none for kind "plain"). Values are read from app/tokens.css at
 * build time; themed tokens show their light and dark values.
 * Pass `items` (from tokens/tokens.json) or a CSS variable `prefix`.
 */
export function ScaleTable({
  kind,
  items,
  prefix,
  exclude = [],
  caption,
}: {
  kind: ScaleKind;
  items?: ScaleItem[];
  /** Token prefix, e.g. "--space-" (used when `items` is not given). */
  prefix?: string;
  exclude?: string[];
  caption: string;
}) {
  const rows: ScaleItem[] = items ?? tokenNames(prefix ?? "").filter((n) => !exclude.includes(n)).map((n) => ({ name: n.slice(2), cssVar: n }));
  const withUsage = rows.some((r) => r.usage);
  const value = (n: string) => {
    const light = tokenValue(n, "light");
    if (!isThemed(n)) return <span className="font-mono">{light}</span>;
    return (
      <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-4">
        <dt>Light</dt>
        <dd className="font-mono">{light}</dd>
        <dt>Dark</dt>
        <dd className="font-mono">{tokenValue(n, "dark")}</dd>
      </dl>
    );
  };
  const preview = kind !== "plain";
  const widths = !preview
    ? withUsage
      ? ["28%", "16%", "56%"]
      : ["50%", "50%"]
    : kind === "shadow"
      ? withUsage
        ? ["20%", "35%", "30%", "15%"]
        : ["25%", "50%", "25%"]
      : withUsage
        ? ["24%", "14%", "40%", "22%"]
        : ["25%", "25%", "50%"];
  const labels = [...(withUsage ? ["Token", "Value", "Usage"] : ["Token", "Value"]), ...(preview ? ["Preview"] : [])];
  return (
    <DocTable
      caption={caption}
      columns={labels.map((label, i) => ({ label, width: widths[i] }))}
      rows={rows.map((r) => ({
        key: r.cssVar,
        cells: [
          <Chip key="t">{r.name}</Chip>,
          <CellText key="v">{value(r.cssVar)}</CellText>,
          ...(withUsage ? [<CellText key="u">{r.usage}</CellText>] : []),
          ...(preview ? [<Visual key="p" kind={kind} cssVar={r.cssVar} />] : []),
        ],
      }))}
    />
  );
}
