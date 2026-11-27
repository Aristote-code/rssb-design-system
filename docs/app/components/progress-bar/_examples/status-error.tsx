import { ProgressBar } from "@/registry/ui/progress-bar";

export function ScanTooLarge() {
  return <ProgressBar status="error" label="birth certificate scan.pdf" value={38} hint="The file is larger than 5 MB. Choose a smaller file" />;
}
