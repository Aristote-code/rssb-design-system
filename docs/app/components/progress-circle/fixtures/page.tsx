import type { Metadata } from "next";
import { ProgressCircle } from "@/registry/ui/progress-circle";

/** Test fixture (not in the nav, not indexed): every size, values, a count, the label positions and long labels, one per [data-case] cell, for tests/progress-circle.test.mjs. */
export const metadata: Metadata = { title: "Progress circle fixtures", robots: { index: false } };

export default function ProgressCircleFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Progress circle fixtures</h1>
      <div className="flex flex-wrap items-start gap-24">
        <div data-case="sm">
          <ProgressCircle size="sm" value={60} label="Profile complete" />
        </div>
        <div data-case="md">
          <ProgressCircle value={60} label="Profile complete" />
        </div>
        <div data-case="lg">
          <ProgressCircle size="lg" value={60} label="Profile complete" />
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-24">
        <div data-case="zero">
          <ProgressCircle value={0} label="Not started" />
        </div>
        <div data-case="full">
          <ProgressCircle value={100} label="Complete" />
        </div>
        <div data-case="over">
          <ProgressCircle value={140} label="Clamped" />
        </div>
        <div data-case="count">
          <ProgressCircle value={7} max={9} valueText="7 of 9" label="Documents reviewed" />
        </div>
      </div>
      <div data-case="end">
        <ProgressCircle size="sm" value={80} label="Profile complete" labelPosition="end" />
      </div>
      <div data-case="hidden">
        <ProgressCircle value={64} label="Ejo Heza savings goal" hideLabel />
      </div>
      <div data-case="long" lang="fr" className="max-w-measure-narrow">
        <ProgressCircle value={156} max={180} valueText="156/180" label="Mois de cotisation pour la pension de vieillesse" />
      </div>
      <div data-case="long-lg" lang="fr">
        <ProgressCircle size="lg" value={156} max={180} valueText="156/180" label="Mois de cotisation" />
      </div>
    </main>
  );
}
