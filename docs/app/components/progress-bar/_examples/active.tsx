import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadingMedicalReport() {
  return <ProgressBar tone="primary" label="Uploading medical report.pdf" value={35} hint="About 20 seconds left" />;
}
