import { QrCode } from "@/registry/ui/qr-code";

/* sm 128, md 160 (default), lg 200. */
export function Sizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-32">
      <QrCode size="sm" label="Small" value="PAY-2026-118734" copyable={false} />
      <QrCode size="md" label="Medium" value="PAY-2026-118734" copyable={false} />
      <QrCode size="lg" label="Large" value="PAY-2026-118734" copyable={false} />
    </div>
  );
}
