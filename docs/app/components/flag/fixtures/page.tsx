import type { Metadata } from "next";
import { Flag } from "@/registry/ui/flag";

/** Test fixture (not in the nav, not indexed): every size, every listed country, the fallback and a labelled flag, one per [data-case] cell. */
export const metadata: Metadata = { title: "Flag fixtures", robots: { index: false } };

const LISTED = ["RW", "BI", "CD", "KE", "TZ", "UG", "ZA", "BE", "FR", "DE", "GB", "US", "SS", "SO"];

export default function FlagFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 py-24">
      <h1>Flag fixtures</h1>
      {([16, 20] as const).map((size) => (
        <div key={size} data-case={`size-${size}`} className="flex flex-wrap items-center gap-8">
          {LISTED.map((code) => (
            <Flag key={code} code={code} size={size} />
          ))}
        </div>
      ))}
      <div data-case="fallback" className="flex items-center gap-8">
        <Flag code="GH" />
        <Flag code="GH" size={16} />
        <span>Ghana</span>
      </div>
      <div data-case="labelled">
        <Flag code="RW" label="Rwanda" />
      </div>
      <div data-case="lower">
        <Flag code="ke" />
      </div>
    </main>
  );
}
