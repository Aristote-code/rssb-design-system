import { ProgressBar } from "@/registry/ui/progress-bar";

export function PayslipUploaded() {
  return <ProgressBar tone="success" label="payslip.pdf" value={100} hint="Uploaded" />;
}
