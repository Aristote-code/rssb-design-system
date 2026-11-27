import type { Metadata } from "next";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";
import { TimingHarness } from "./timing-harness";

/** Test fixture (not in the nav, not indexed): every shape, text style and line count, one per [data-case] cell. */
export const metadata: Metadata = { title: "Skeleton fixtures", robots: { index: false } };

const STYLES = ["caption-regular", "content-regular", "feature-bold"] as const;

export default function SkeletonFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Skeleton fixtures</h1>
      <div className="grid max-w-measure-narrow gap-24">
        {STYLES.map((s) => (
          <div key={s} data-case={`text-${s}`}>
            <Skeleton textStyle={s} />
          </div>
        ))}
        <div data-case="text-lines">
          <Skeleton lines={3} />
        </div>
        <div data-case="block">
          <Skeleton shape="block" className="h-control-md-height w-1/2" />
        </div>
        <div data-case="circle">
          <Skeleton shape="circle" className="size-avatar-40" />
        </div>
        <div data-case="group">
          <SkeletonGroup label="Loading claims" className="grid gap-8">
            <Skeleton className="w-1/2" />
            <Skeleton textStyle="caption-regular" className="w-1/3" />
          </SkeletonGroup>
        </div>
      </div>
      <TimingHarness />
    </main>
  );
}
