import { ProgressBar } from "@/registry/ui/progress-bar";

export function PayslipUploaded() {
  return <ProgressBar status="success" label="payslip.pdf" value={100} hint="Uploaded" />;
}
