import { Skeleton } from "@/registry/ui/skeleton";

export function AvatarSizes() {
  return (
    <div className="flex items-center gap-16">
      <Skeleton shape="circle" className="size-avatar-32" />
      <Skeleton shape="circle" className="size-avatar-40" />
      <Skeleton shape="circle" className="size-avatar-64" />
    </div>
  );
}
