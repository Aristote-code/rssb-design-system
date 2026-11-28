import type { Metadata } from "next";
import { FeaturedIcon, type FeaturedIconSize, type FeaturedIconStyle, type FeaturedIconTone } from "@/registry/ui/featured-icon";

/** Test fixture (not in the nav, not indexed): every style x tone at md, every size of light and ring, one per [data-case] cell, for tests/featured-icon.test.mjs. */
export const metadata: Metadata = { title: "Featured icon fixtures", robots: { index: false } };

const STYLES: FeaturedIconStyle[] = ["light", "ring", "solid", "outline"];
const TONES: FeaturedIconTone[] = ["primary", "success", "warning", "error", "neutral"];
const SIZES: FeaturedIconSize[] = ["sm", "md", "lg", "xl"];

export default function FeaturedIconFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Featured icon fixtures</h1>
      {STYLES.map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-16">
          {TONES.map((t) => (
            <div key={t} data-case={`${v}-${t}`}>
              <FeaturedIcon icon="receipt-text" variant={v} tone={t} />
            </div>
          ))}
        </div>
      ))}
      {(["light", "ring", "outline"] as const).map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-16">
          {SIZES.map((s) => (
            <div key={s} data-case={`${v}-size-${s}`}>
              <FeaturedIcon icon="receipt-text" variant={v} size={s} />
            </div>
          ))}
        </div>
      ))}
    </main>
  );
}
