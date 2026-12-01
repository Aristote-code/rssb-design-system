import { DocTable } from "./DocTable";
import { Code } from "./Typography";
import { figmaParity, type ParityFamily } from "@/lib/figma-parity";

/**
 * "Same as Figma": token, our value, Figma's value, and "Same" or the reason it differs. Generated
 * from tokens/figma.json, the file npm run validate:tokens checks the tokens against, so the table
 * and the check cannot disagree. Server component.
 */
export function FigmaParityTable({ family, only, caption }: { family: ParityFamily; only?: (token: string) => boolean; caption: string }) {
  const rows = figmaParity(family, only);
  return (
    <DocTable
      caption={caption}
      columns={[
        { label: "Token", width: "20%" },
        { label: "Ours", width: "24%" },
        { label: "Figma", width: "24%" },
        { label: "Same or why not", width: "32%" },
      ]}
      rows={rows.map((r) => ({
        key: r.token,
        cells: [<Code key="t">{r.token}</Code>, <Code key="o">{r.ours}</Code>, r.same ? "The same" : <Code key="f">{r.figma}</Code>, r.why],
      }))}
    />
  );
}
