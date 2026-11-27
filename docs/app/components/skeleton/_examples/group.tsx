import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function BeneficiaryLoading() {
  return (
    <SkeletonGroup label="Loading beneficiaries" className="grid gap-8">
      <Skeleton textStyle="content-regular" className="w-1/2" />
      <Skeleton textStyle="caption-regular" lines={2} />
    </SkeletonGroup>
  );
}
