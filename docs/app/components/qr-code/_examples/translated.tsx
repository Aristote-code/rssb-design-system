"use client";

import { QrCode } from "@/registry/ui/qr-code";

/* Kinyarwanda: the words come from the translation files. */
export function Translated() {
  return (
    <div lang="rw">
      <QrCode
        label="Nimero yo kwishyura"
        value="PAY-2026-118734"
        description="Sikana ukoresheje MoMo cyangwa porogaramu ya banki yawe, cyangwa wandike nimero."
        downloadName="rssb-kwishyura-PAY-2026-118734.png"
        text={{ copy: "Koporora", copied: "Byakoporowe", download: "Kuramo", imageLabel: (label, value) => `QR code ya ${label} ${value}` }}
      />
    </div>
  );
}
