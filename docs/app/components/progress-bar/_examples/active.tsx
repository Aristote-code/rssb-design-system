import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadingMedicalReport() {
  return <ProgressBar status="active" label="Uploading medical report.pdf" value={35} hint="About 20 seconds left" />;
}
