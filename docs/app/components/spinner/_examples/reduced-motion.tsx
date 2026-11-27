import { Spinner } from "@/registry/ui/spinner";

export function LoadingStatements() {
  // With Reduce motion on, the arc stops at a quarter turn; the words still say it is loading.
  return <Spinner label="Loading statements" />;
}
