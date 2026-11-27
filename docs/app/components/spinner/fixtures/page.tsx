import type { Metadata } from "next";
import { Spinner } from "@/registry/ui/spinner";
import { TimingHarness } from "./timing-harness";

/** Test fixture (not in the nav, not indexed): every size x tone x label state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Spinner fixtures", robots: { index: false } };

const SIZES = [16, 20, 24] as const;
const TONES = ["brand", "current"] as const;

export default function SpinnerFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Spinner fixtures</h1>
      <div className="grid gap-16">
        {TONES.map((tone) =>
          SIZES.map((size) => (
            <div key={`${tone}-${size}`} className="flex flex-wrap items-center gap-24 text-info">
              <div data-case={`${tone}-${size}`}>
                <Spinner tone={tone} size={size} label="Loading contributions" />
              </div>
              <div data-case={`${tone}-${size}-hidden`}>
                <Spinner tone={tone} size={size} showLabel={false} label="Loading contributions" />
              </div>
            </div>
          )),
        )}
      </div>
      <div data-case="long" className="w-full max-w-measure-narrow">
        <Spinner lang="rw" label="Turimo gushaka imisanzu yawe ya buri kwezi n'iy'umukoresha wawe" />
      </div>
      <TimingHarness />
    </main>
  );
}
