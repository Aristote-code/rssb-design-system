import { hasToken, px, tokenAlias, tokenValue } from "@/lib/tokens";
import { CellText, Chip, DocTable } from "./DocTable";

/** One spec row. `prop` is the component-token property, e.g. "padding-x". */
export type SpecRow = { label: string; prop: string; kind?: "length" | "text" };

export const DEFAULT_SPEC_ROWS: SpecRow[] = [
  { label: "Height", prop: "height" },
  { label: "Padding y", prop: "padding-y" },
  { label: "Padding x", prop: "padding-x" },
  { label: "Gap", prop: "gap" },
  { label: "Radius", prop: "radius" },
  { label: "Text", prop: "font-size", kind: "text" },
  { label: "Icon", prop: "icon" },
];

/** `--button-md-height`, falling back to the shared `--button-height`. */
export function componentToken(component: string, size: string, prop: string) {
  const sized = `--${component}-${size}-${prop}`;
  if (hasToken(sized)) return sized;
  const shared = `--${component}-${prop}`;
  if (hasToken(shared)) return shared;
  throw new Error(`tokens.css: neither ${sized} nor ${shared} is defined`);
}

/**
 * The last named token in a component token's alias chain, e.g. `space-40`
 * (--button-md-height -> --rssb-button-md-height -> --rssb-space-40), without
 * the `rssb-` prefix. A text size shows its style name (`button-md-label`).
 */
export function specAlias(component: string, size: string, prop: string) {
  const name = componentToken(component, size, prop);
  let last: string | null = null;
  for (let a = tokenAlias(name), guard = 0; a && guard < 10; a = tokenAlias(`--${a}`), guard++) last = a;
  return (last ?? name.slice(2)).replace(/^rssb-/, "").replace(/^type-(.+)-size$/, "$1");
}

/** Chip text: the scale token and its px value, e.g. `space-40 · 40`, or `text-sm · 14/20`. */
export function specLabel(component: string, size: string, prop: string, kind: SpecRow["kind"] = "length") {
  const name = componentToken(component, size, prop);
  const alias = specAlias(component, size, prop);
  // A value that is the component's own token (not a scale step) shows the
  // number only: the row and column already name it, and the table stays narrow.
  const own = alias.startsWith(`${component}-`);
  const value =
    kind === "text"
      ? `${px(tokenValue(name))}/${px(tokenValue(componentToken(component, size, "line-height")))}`
      : px(tokenValue(name));
  return own ? value : `${alias} · ${value}`;
}

/**
 * Size spec table (gap-fill P8) in AlignUI's props-table chrome.
 * Rows are properties, columns are sizes (transposed from the gap-fill sketch so
 * it fits the 744 measure without scrolling). Every value is read from the
 * --{component}-{size}-{property} tokens in app/tokens.css at build time and
 * shown as a code chip: scale token · px, or px alone for a component-only value.
 */
export function SizeSpecTable({
  component,
  sizes,
  rows = DEFAULT_SPEC_ROWS,
  caption,
}: {
  component: string;
  sizes: { id: string; label: string }[];
  rows?: SpecRow[];
  caption: string;
}) {
  const share = `${Math.floor(100 / (sizes.length + 1))}%`;
  return (
    <DocTable
      caption={caption}
      columns={[{ label: "Property", width: share }, ...sizes.map((s) => ({ label: s.label, width: share }))]}
      rows={rows.map((r) => ({
        key: r.prop,
        cells: [
          <CellText key="l">{r.label}</CellText>,
          ...sizes.map((s) => <Chip key={s.id}>{specLabel(component, s.id, r.prop, r.kind)}</Chip>),
        ],
      }))}
    />
  );
}
