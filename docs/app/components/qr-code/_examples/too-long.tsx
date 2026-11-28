import { QrCode } from "@/registry/ui/qr-code";

/* A value too long for a QR code: a note in place of the code; the text still shows and copies. */
export function TooLong() {
  const notes = "Declaration DEC-2026-11-UMC ".repeat(110).trim();
  return <QrCode label="Declaration notes" value={notes} displayValue="DEC-2026-11-UMC" />;
}
