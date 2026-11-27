import { Skeleton } from "@/registry/ui/skeleton";

export function ChartAndButton() {
  return (
    <div className="grid gap-16">
      <Skeleton shape="block" className="aspect-video w-full" />
      <Skeleton shape="block" className="h-control-md-height w-1/3" />
    </div>
  );
}
