import { tokenAlias, tokenNames, tokenRaw } from "@/lib/tokens";
import { Chip, DocTable } from "./DocTable";

/** A code chip naming the primitive, with a 16×16 swatch of that primitive (theme-independent). */
function ValueChip({ name, theme }: { name: string; theme: "light" | "dark" }) {
  const alias = tokenAlias(name, theme);
  if (!alias) return <Chip>{tokenRaw(name, theme)}</Chip>;
  return (
    <Chip>
      <span
        aria-hidden="true"
        className="block h-16 w-16 shrink-0 rounded-2xs ring-1 ring-inset ring-border-strong"
        style={{ background: `var(--${alias})` }}
      />
      {alias}
    </Chip>
  );
}

/**
 * Light → dark mapping (gap-fill P5) in AlignUI's props-table chrome:
 * Token | Light | Dark. Each value is an AlignUI code chip with a swatch.
 * Rows are every token with `prefix` in app/tokens.css, read at build time,
 * so the table is always what the site ships.
 */
export function ThemeMappingTable({ prefix = "--color-", caption }: { prefix?: string; caption: string }) {
  return (
    <DocTable
      caption={caption}
      columns={[
        { label: "Token", width: "40%" },
        { label: "Light", width: "30%" },
        { label: "Dark", width: "30%" },
      ]}
      rows={tokenNames(prefix).map((n) => ({
        key: n,
        cells: [<Chip key="t">{n}</Chip>, <ValueChip key="l" name={n} theme="light" />, <ValueChip key="d" name={n} theme="dark" />],
      }))}
    />
  );
}
