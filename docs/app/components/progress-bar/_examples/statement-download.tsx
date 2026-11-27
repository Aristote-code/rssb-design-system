import { ProgressBar } from "@/registry/ui/progress-bar";

export function StatementDownload() {
  return <ProgressBar label="Downloading statement for 2024" value={30} hint="About 1 minute left" />;
}
