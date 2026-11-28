import { QrCode } from "@/registry/ui/qr-code";

/* No Copy and no Download: the value still shows as text. */
export function CodeOnly() {
  return <QrCode label="Voucher" value="VCH-88213-KGL" copyable={false} />;
}
