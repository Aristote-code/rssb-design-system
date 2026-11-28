import { Link } from "@/registry/ui/link";

export function ForwardArrow() {
  return (
    <div className="flex flex-wrap items-center gap-24">
      <Link variant="standalone" arrow="forward" href="#contributions">
        View contribution history
      </Link>
      <Link variant="standalone" size="sm" arrow="forward" href="#contributions">
        View contribution history
      </Link>
    </div>
  );
}
