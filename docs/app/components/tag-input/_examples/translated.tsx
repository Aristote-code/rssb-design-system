"use client";

import { FieldTextProvider } from "@/registry/ui/field";
import { TagInput } from "@/registry/ui/tag-input";

export function RecipientsInKinyarwanda() {
  return (
    <FieldTextProvider text={{ optional: "(Si ngombwa)", errorPrefix: "Ikosa:" }}>
      <div lang="rw">
        <TagInput
          label="Aderesi za imeyili zohererezwa raporo y'imisanzu"
          hint="Kanda Enter nyuma ya buri aderesi"
          placeholder="Urugero: uwase@example.rw"
          defaultValue={["imari@akagera.rw"]}
          text={{
            added: "Byongeweho",
            remove: (v) => `Kuraho ${v}`,
            addedOne: (v) => `${v} yongeweho`,
            removedOne: (v) => `${v} yakuweho`,
            duplicate: (v) => `${v} isanzwe irimo`,
            tooMany: (max) => `Ushobora kongeraho ${max} gusa`,
          }}
        />
      </div>
    </FieldTextProvider>
  );
}
