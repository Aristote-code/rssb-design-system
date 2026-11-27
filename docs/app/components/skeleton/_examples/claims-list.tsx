import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function ClaimsListLoading() {
  return (
    <SkeletonGroup label="Loading claims" className="grid divide-y divide-default rounded-lg border border-default bg-surface">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center justify-between gap-16 px-16 py-12">
          <div className="grid min-w-0 flex-1">
            <Skeleton textStyle="content-regular" className="w-3/5" />
            <Skeleton textStyle="caption-regular" className="w-2/5" />
          </div>
          <Skeleton textStyle="caption-regular" className="w-1/5" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
