import type { Metadata } from "next";
import { QrCode } from "@/registry/ui/qr-code";

/** Test fixture (not in the nav, not indexed): sizes, layouts, levels, copy and download, too long and Kinyarwanda, one per [data-case] cell, for tests/qr-code.test.mjs. */
export const metadata: Metadata = { title: "QR code fixtures", robots: { index: false } };

export default function QrCodeFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">QR code fixtures</h1>
      <div data-case="default">
        <QrCode label="Payment reference" value="PAY-2026-118734" description="Scan with MoMo or your bank app." downloadName="pay.png" />
      </div>
      <div data-case="sizes" className="flex flex-wrap gap-24">
        <QrCode size="sm" label="Small" value="PAY-2026-118734" copyable={false} />
        <QrCode size="md" label="Medium" value="PAY-2026-118734" copyable={false} />
        <QrCode size="lg" label="Large" value="PAY-2026-118734" copyable={false} />
      </div>
      <div data-case="inline">
        <QrCode layout="inline" size="sm" label="RSSB number" value="10467015E" />
      </div>
      <div data-case="levels" className="flex flex-wrap gap-24">
        <QrCode size="sm" errorCorrection="L" label="L" value="https://rssb.rw/verify/RCT-2026-118734" copyable={false} />
        <QrCode size="sm" errorCorrection="H" label="H" value="https://rssb.rw/verify/RCT-2026-118734" copyable={false} />
      </div>
      <div data-case="display">
        <QrCode label="Receipt" value="https://rssb.rw/verify/RCT-2026-118734" displayValue="RCT-2026-118734" />
      </div>
      <div data-case="too-long">
        <QrCode label="Notes" value={"x".repeat(3000)} displayValue="DEC-2026-11-UMC" />
      </div>
      <div data-case="rw" lang="rw">
        <QrCode label="Nimero yo kwishyura" value="PAY-2026-118734" description="Sikana ukoresheje MoMo cyangwa porogaramu ya banki yawe, cyangwa wandike nimero." />
      </div>
    </main>
  );
}
