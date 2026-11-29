import type { Metadata } from "next";
import { Grid, type GridColumns, type GridGap } from "@/registry/ui/grid";

/** Test fixture (not in the nav, not indexed): every column count and gap, and a list grid, one per [data-case] cell, for tests/grid.test.mjs. */
export const metadata: Metadata = { title: "Grid fixtures", robots: { index: false } };

const Item = ({ n, tall }: { n: number; tall?: boolean }) => (
  <div data-part="item" className="rounded-lg border border-solid border-default bg-surface p-16 text-caption-regular text-primary">
    Item {n}
    {tall ? <p className="m-0">A longer item that wraps onto more lines than the others in its row.</p> : null}
  </div>
);

export default function GridFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Grid fixtures</h1>
      {([2, 3, 4] as GridColumns[]).map((c) => (
        <div key={c} data-case={`columns-${c}`}>
          <Grid columns={c}>
            {[1, 2, 3, 4].map((n) => (
              <Item key={n} n={n} tall={n === 1} />
            ))}
          </Grid>
        </div>
      ))}
      {([16, 24, 32] as GridGap[]).map((g) => (
        <div key={g} data-case={`gap-${g}`}>
          <Grid gap={g}>
            {[1, 2, 3].map((n) => (
              <Item key={n} n={n} />
            ))}
          </Grid>
        </div>
      ))}
      <div data-case="list">
        <Grid as="ul" aria-label="Figures">
          {[1, 2, 3].map((n) => (
            <li key={n} className="grid">
              <Item n={n} />
            </li>
          ))}
        </Grid>
      </div>
    </main>
  );
}
