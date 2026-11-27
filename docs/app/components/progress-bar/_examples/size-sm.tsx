import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadingIdCopy() {
  return <ProgressBar size="sm" label="Uploading national ID.jpg" value={72} hint="About 5 seconds left" />;
}
