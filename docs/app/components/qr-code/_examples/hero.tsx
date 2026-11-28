import { QrCode } from "@/registry/ui/qr-code";

/* A payment reference: scan it in a mobile money or bank app, or type it. */
export function PaymentReference() {
  return (
    <QrCode
      label="Payment reference"
      value="PAY-2026-118734"
      description="Scan with MoMo or your bank app, or enter the reference."
      downloadName="rssb-payment-PAY-2026-118734.png"
    />
  );
}
