import { Link } from "@/registry/ui/link";
import { StatCard } from "@/registry/ui/stat-card";

export function DocumentsToReview() {
  return (
    <StatCard
      icon="document-text"
      label="Documents to review"
      value="23"
      action={
        <Link href="#documents" variant="standalone" size="sm" aria-label="View all documents to review">
          View all
        </Link>
      }
    />
  );
}
