import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function StatementDetailLoading() {
  return (
    <section aria-labelledby="statement-title" className="grid gap-16">
      <h4 id="statement-title" className="text-highlight-medium text-primary">
        Statement for 2024
      </h4>
      <SkeletonGroup label="Loading statement" className="grid gap-24">
        <Skeleton lines={3} />
        <div className="grid gap-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between gap-16">
              <Skeleton textStyle="caption-regular" className="w-2/5" />
              <Skeleton textStyle="caption-regular" className="w-1/5" />
            </div>
          ))}
        </div>
      </SkeletonGroup>
    </section>
  );
}
