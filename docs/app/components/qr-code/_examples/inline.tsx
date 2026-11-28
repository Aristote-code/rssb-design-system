import { QrCode } from "@/registry/ui/qr-code";

/* The text beside the code from 640: a member card, a receipt footer. */
export function InlineLayout() {
  return (
    <QrCode
      layout="inline"
      size="sm"
      label="RSSB number"
      value="10467015E"
      description="Show this code at the health facility reception."
    />
  );
}
