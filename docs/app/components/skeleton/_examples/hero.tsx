import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function MembersLoading() {
  return (
    <SkeletonGroup label="Loading members" className="grid gap-16 rounded-lg border border-default bg-surface p-16">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-12">
          <Skeleton shape="circle" className="size-avatar-40" />
          <div className="grid min-w-0 flex-1">
            <Skeleton textStyle="content-regular" className="w-1/2" />
            <Skeleton textStyle="caption-regular" className="w-1/3" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
