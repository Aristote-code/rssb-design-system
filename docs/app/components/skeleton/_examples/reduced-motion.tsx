import { Skeleton } from "@/registry/ui/skeleton";

export function StillLines() {
  // With Reduce motion on, the shapes stay still instead of pulsing.
  return <Skeleton lines={2} />;
}
