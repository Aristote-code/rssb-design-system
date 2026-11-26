import type { ReactNode } from "react";
import { ScrollRoom } from "./ScrollRoom";

type Axis = { id: string; label: string }[];

/**
 * Variant × size matrix (gap-fill P6), placed inside an AlignUI preview block.
 * A table so screen readers announce the row (variant) and column (size) of each
 * cell; laid out as a grid with 16 between rows and columns (border-spacing 16).
 * Row and column captions use AlignUI's caption style (mono 14/20 muted, 12/16 below 768).
 * Scrolls sideways when the preview is narrower than the matrix.
 */
export function VariantMatrix({
  caption,
  rows,
  columns,
  rowHeader = "Variant",
  cell,
}: {
  caption: string;
  rows: Axis;
  columns: Axis;
  rowHeader?: string;
  cell: (rowId: string, columnId: string) => ReactNode;
}) {
  const label = "font-mono text-xs font-regular text-text-muted md:text-sm";
  return (
    <ScrollRoom>
      <table className="mx-auto border-separate border-spacing-16">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={`${label} text-left`}>
              <span className="sr-only">{rowHeader}</span>
            </th>
            {columns.map((c) => (
              <th key={c.id} scope="col" className={`${label} text-center`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row" className={`${label} text-left`}>
                {r.label}
              </th>
              {columns.map((c) => (
                <td key={c.id} className="text-center align-middle">
                  {cell(r.id, c.id)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRoom>
  );
}
