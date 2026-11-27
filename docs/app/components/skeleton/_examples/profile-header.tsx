import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function MemberProfileLoading() {
  return (
    <SkeletonGroup label="Loading member profile" className="flex items-center gap-16 rounded-lg border border-default bg-surface p-24">
      <Skeleton shape="circle" className="size-avatar-64" />
      <div className="grid min-w-0 flex-1">
        <Skeleton textStyle="feature-bold" className="w-2/3" />
        <Skeleton textStyle="caption-regular" className="w-1/2" />
      </div>
    </SkeletonGroup>
  );
}
