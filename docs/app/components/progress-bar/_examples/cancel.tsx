import { Button } from "@/registry/ui/button";
import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadWithCancel() {
  return (
    <div className="flex items-start gap-8">
      <ProgressBar className="flex-1" label="Uploading payslip.pdf" value={45} hint="About 20 seconds left" />
      <Button variant="ghost" size="sm" className="-my-8">
        Cancel upload
      </Button>
    </div>
  );
}
