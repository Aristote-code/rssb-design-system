import { Badge } from "@/registry/ui/badge";
import { QrCode } from "@/registry/ui/qr-code";

/* Claims officer: the verification code beside a claim reference. */
export function OfficerVerify() {
  return (
    <div className="flex flex-col gap-16">
      <div className="flex items-center justify-between gap-12">
        <h3 className="m-0 text-content-bold text-primary">Claim CLM-2026-0142</h3>
        <Badge variant="success" showIcon>
          Approved
        </Badge>
      </div>
      <QrCode
        layout="inline"
        size="sm"
        label="Approval code"
        value="https://rssb.rw/verify/CLM-2026-0142"
        displayValue="CLM-2026-0142-A7"
        description="King Faisal Hospital scans this code to confirm the approval."
        downloadName="approval-CLM-2026-0142.png"
      />
    </div>
  );
}
