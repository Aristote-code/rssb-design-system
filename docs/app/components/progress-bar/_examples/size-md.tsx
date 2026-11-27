import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadingContract() {
  return <ProgressBar size="md" label="Uploading employment contract.pdf" value={40} hint="About 30 seconds left" />;
}
