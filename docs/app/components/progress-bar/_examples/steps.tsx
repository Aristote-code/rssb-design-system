import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadingAttachments() {
  return <ProgressBar label="Uploading claim attachments" value={67} valueText="2 of 3 files" hint="About 10 seconds left" />;
}
