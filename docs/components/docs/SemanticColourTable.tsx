import { aliasOf, cssVar, hexOf, usageText, type ColourToken, type Theme } from "@/lib/rssb";
import { CellText, Chip, DocTable } from "./DocTable";

/** Code chip naming the primitive, with a 16×16 swatch of it (primitives are the same in both themes). */
function Target({ name, theme }: { name: string; theme: Theme }) {
  const alias = aliasOf(name, theme) ?? name;
  return (
    <div className="flex flex-col items-start gap-4">
      <Chip>
        <span
          aria-hidden="true"
          className="block h-16 w-16 shrink-0 rounded-2xs ring-1 ring-inset ring-border-strong"
          style={{ background: `var(${cssVar(alias)})` }}
        />
        {alias}
      </Chip>
      <span className="font-mono text-xs text-text-muted">{hexOf(name, theme)}</span>
    </div>
  );
}

/**
 * Semantic colour tokens in the light and dark themes (gap-fill P5), from
 * tokens/tokens.json: Token | Light | Dark | Usage. Each value is
 * the primitive it points at, with its swatch and hex.
 */
export function SemanticColourTable({ tokens, caption }: { tokens: ColourToken[]; caption: string }) {
  return (
    <DocTable
      caption={caption}
      columns={[
        { label: "Token", width: "22%" },
        { label: "Light", width: "20%" },
        { label: "Dark", width: "20%" },
        { label: "Usage", width: "38%" },
      ]}
      rows={tokens.map((t) => ({
        key: t.name,
        cells: [
          <Chip key="t">{t.name}</Chip>,
          <Target key="l" name={t.name} theme="light" />,
          <Target key="d" name={t.name} theme="dark" />,
          <CellText key="u">{usageText(t.usage)}</CellText>,
        ],
      }))}
    />
  );
}
