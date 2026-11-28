import { QrCode } from "@/registry/ui/qr-code";

/* The code opens the verification page; people read and copy the short reference. */
export function DisplayValue() {
  return (
    <QrCode
      label="Receipt"
      value="https://rssb.rw/verify/RCT-2026-118734"
      displayValue="RCT-2026-118734"
      description="Scan to check this receipt on rssb.rw."
    />
  );
}
