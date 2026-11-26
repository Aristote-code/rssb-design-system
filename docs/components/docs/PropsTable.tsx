import type { ReactNode } from "react";
import { CellText, Chip, ChipList, DocTable } from "./DocTable";

export type PropRow = {
  prop: string;
  type: string[];
  default?: string;
  description: ReactNode;
  /** Marks the prop with an accent asterisk and a screen-reader "(required)". */
  required?: boolean;
};

/**
 * Prop | Type | Default | Description (gap-fill P1).
 * AlignUI's chrome is kept; the ⓘ popover is replaced by a visible Description
 * column (20 / 30 / 15 / 35 %), and required props carry a marker.
 */
export function PropsTable({ rows, caption }: { rows: PropRow[]; caption: string }) {
  return (
    <DocTable
      caption={caption}
      columns={[
        { label: "Prop", width: "20%" },
        { label: "Type", width: "30%" },
        { label: "Default", width: "15%" },
        { label: "Description", width: "35%" },
      ]}
      rows={rows.map((r) => ({
        key: r.prop,
        cells: [
          <span key="p" className="whitespace-nowrap font-mono text-xs font-medium text-text md:text-sm">
            {r.prop}
            {r.required && (
              <>
                <span aria-hidden="true" className="ml-2 text-accent-text">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            )}
          </span>,
          <ChipList key="t" items={r.type} />,
          r.default ? <Chip key="d">{r.default}</Chip> : <span key="d" className="sr-only">None</span>,
          <CellText key="x">{r.description}</CellText>,
        ],
      }))}
    />
  );
}
