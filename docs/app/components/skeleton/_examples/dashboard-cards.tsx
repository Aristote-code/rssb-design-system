import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

const cards = ["Pension balance", "Medical cover", "Maternity leave"];

export function DashboardLoading() {
  return (
    <SkeletonGroup label="Loading your benefits" className="grid gap-16 sm:grid-cols-3">
      {cards.map((title) => (
        <section key={title} aria-label={title} className="grid gap-8 rounded-lg border border-default bg-surface p-24">
          <p className="text-caption-medium text-secondary">{title}</p>
          <Skeleton textStyle="feature-bold" className="w-3/4" />
          <Skeleton textStyle="caption-regular" className="w-1/2" />
        </section>
      ))}
    </SkeletonGroup>
  );
}
