import { Card } from "@/registry/ui/card";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function FiguresLoading() {
  return (
    <SkeletonGroup label="Loading figures">
      <ul className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2">
        {[0, 1].map((i) => (
          <li key={i} className="grid">
            <Card padding="md" className="gap-16">
              <Skeleton shape="circle" className="size-avatar-48" />
              <div className="flex flex-col gap-8">
                <Skeleton textStyle="caption-regular" className="w-1/2" />
                <Skeleton textStyle="feature-bold" className="w-1/3" />
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </SkeletonGroup>
  );
}
