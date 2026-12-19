import { Badge } from "@/registry/ui/badge";

export function Counts() {
  return (
    <div className="grid gap-16">
      <h4 className="flex flex-wrap items-center gap-8 text-content-bold text-primary">
        Messages{" "}
        <Badge tone="primary">
          3<span className="sr-only"> new</span>
        </Badge>
      </h4>
      <h4 className="flex flex-wrap items-center gap-8 text-content-bold text-primary">
        Contributions{" "}
        <Badge tone="error">
          2 overdue
        </Badge>
      </h4>
    </div>
  );
}
