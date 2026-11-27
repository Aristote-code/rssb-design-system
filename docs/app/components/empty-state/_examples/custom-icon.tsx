import { EmptyState } from "@/registry/ui/empty-state";

export function NoStatements() {
  return (
    <EmptyState
      icon="document-text"
      title="No statements for 2025"
      description="Your 2025 contribution statement is ready in January 2026."
    />
  );
}
