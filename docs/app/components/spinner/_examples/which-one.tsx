import { Button } from "@/registry/ui/button";
import { ProgressBar } from "@/registry/ui/progress-bar";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";
import { Spinner } from "@/registry/ui/spinner";

/* A button was pressed: the button shows it, at once, and keeps its label. */
export function PressedButton() {
  return <Button loading>Pay contribution</Button>;
}

/* A region whose layout is known (a list, a card, a table): shapes in that layout. */
export function KnownLayout() {
  return (
    <SkeletonGroup label="Loading members" className="flex w-full items-center gap-12">
      <Skeleton shape="circle" className="size-avatar-40" />
      <Skeleton lines={2} textStyle="caption-regular" className="min-w-0 flex-1" />
    </SkeletonGroup>
  );
}

/* A small module or an unknown layout, for a few seconds: a spinner with words. */
export function SmallModule() {
  return <Spinner label="Loading contributions" />;
}

/* Measurable work (an upload, a batch) or more than about 10 seconds: a progress bar. */
export function MeasurableWork() {
  return <ProgressBar label="Uploading payslip.pdf" value={64} hint="About 15 seconds left" />;
}
