import type { Metadata } from "next";
import { Divider } from "@/registry/ui/divider";

/** Test fixture (not in the nav, not indexed): every Divider orientation and slot, one per [data-case] cell. */
export const metadata: Metadata = { title: "Divider fixtures", robots: { index: false } };

export default function DividerFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Divider fixtures</h1>
      <div data-case="horizontal" className="w-full max-w-measure-narrow">
        <Divider />
      </div>
      <div data-case="vertical" className="flex h-control-md-height items-stretch gap-16">
        <span>48 employees</span>
        <Divider orientation="vertical" />
        <span>RWF 4,812,600</span>
      </div>
      <div data-case="label" className="w-full max-w-measure-narrow">
        <Divider label="or" />
      </div>
      <div data-case="separator" className="w-full max-w-measure-narrow">
        <Divider decorative={false} />
      </div>
      <div data-case="separator-label" className="w-full max-w-measure-narrow">
        <Divider decorative={false} label="2025" />
      </div>
      <div data-case="long" lang="fr" className="w-control-lg-height">
        <Divider label="ou continuer avec" />
      </div>
      <div data-case="attrs" className="w-full max-w-measure-narrow">
        <Divider id="divider-attrs" className="my-16" />
      </div>
    </main>
  );
}
