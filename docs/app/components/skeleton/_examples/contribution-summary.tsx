import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function ContributionSummaryLoading() {
  return (
    <section aria-labelledby="summary-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h4 id="summary-title" className="text-caption-medium text-secondary">
        Contributions this year
      </h4>
      <SkeletonGroup label="Loading your contributions" className="grid gap-16">
        <div className="grid">
          <Skeleton textStyle="feature-bold" className="w-1/2" />
          <Skeleton textStyle="caption-regular" className="w-2/3" />
        </div>
        <Skeleton shape="block" className="h-control-md-height w-1/2" />
      </SkeletonGroup>
    </section>
  );
}
