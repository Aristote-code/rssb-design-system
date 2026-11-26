import { contrastResults } from "@/lib/rssb";
import { CellText, Chip, DocTable } from "./DocTable";

const fmt = (r: number) => `${r.toFixed(2)}:1`;

function Lowest({ list, min }: { list: { bg: string; r: number }[]; min: number }) {
  const low = list.reduce((a, b) => (b.r < a.r ? b : a));
  const fails = list.filter((x) => x.r < min).length;
  return (
    <CellText>
      <span className="font-mono">{fmt(low.r)}</span> on {low.bg}
      <br />
      <span className="text-text-muted">{fails ? `${fails} below ${min}:1` : `all ${list.length} pass`}</span>
    </CellText>
  );
}

/**
 * Contrast of every text and mark token on each surface its usage note names,
 * computed from tokens/tokens.json at build time. Shows the lowest pair per theme.
 */
export function ContrastTable({ caption }: { caption: string }) {
  return (
    <DocTable
      caption={caption}
      columns={[
        { label: "Token", width: "22%" },
        { label: "Minimum", width: "14%" },
        { label: "Light: lowest", width: "22%" },
        { label: "Dark: lowest", width: "22%" },
        { label: "Surfaces", width: "20%" },
      ]}
      rows={contrastResults().map((p) => ({
        key: p.fg,
        cells: [
          <Chip key="t">{p.fg}</Chip>,
          <CellText key="m">{p.kind === "text" ? "4.5:1 text" : "3:1 mark"}</CellText>,
          <Lowest key="l" list={p.light} min={p.min} />,
          <Lowest key="d" list={p.dark} min={p.min} />,
          <CellText key="s">{p.light.length}</CellText>,
        ],
      }))}
    />
  );
}
