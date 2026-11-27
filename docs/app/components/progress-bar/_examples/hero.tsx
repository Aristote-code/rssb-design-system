import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadingPayslip() {
  return <ProgressBar label="Uploading payslip.pdf" value={64} hint="About 15 seconds left" />;
}
