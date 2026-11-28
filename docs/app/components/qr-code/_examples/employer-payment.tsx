import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { QrCode } from "@/registry/ui/qr-code";

/* Employer: pay November's contributions with mobile money or at the bank. */
export function EmployerPayment() {
  return (
    <Card className="flex flex-col gap-24 sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-col gap-16">
        <h3 className="m-0 text-feature-bold text-primary">Pay November contributions</h3>
        <DescriptionList aria-label="Payment details">
          <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
          <DescriptionItem label="Amount due" amount={2184000} />
          <DescriptionItem label="Due by" date="2026-12-15" />
        </DescriptionList>
      </div>
      <QrCode
        label="Payment reference"
        value="PAY-2026-118734"
        description="Scan in MoMo or your bank app."
        downloadName="umucyo-november-PAY-2026-118734.png"
      />
    </Card>
  );
}
