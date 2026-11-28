import { LookupResult } from "@/registry/ui/lookup";

/* While the lookup runs: a skeleton of the panel, named for screen readers. */
export function Loading() {
  return <LookupResult status="loading" query="1199580023450022" />;
}
