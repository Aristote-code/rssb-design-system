"use client";

import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";

/* text: the words the card prints, from the translation files. Kinyarwanda. */
export function ContactKinyarwanda() {
  return (
    <div lang="rw">
      <EditableCard
        title="Aho tukubona"
        description="Twohereza hano ubutumwa bukwibutsa n'amabaruwa"
        text={{ edit: "Hindura", cancel: "Reka", save: "Bika impinduka", saved: "Impinduka zabitswe", failed: "Ntitwashoboye kubika impinduka. Ongera ugerageze." }}
        view={
          <DescriptionList layout="inline">
            <DescriptionItem label="Nimero ya telefoni">078 812 3456</DescriptionItem>
            <DescriptionItem label="Imeyili">uwase.aline@example.rw</DescriptionItem>
          </DescriptionList>
        }
      >
        <Input label="Nimero ya telefoni" type="tel" name="phone" defaultValue="078 812 3456" required />
        <Input label="Imeyili" type="email" name="email" defaultValue="uwase.aline@example.rw" required />
      </EditableCard>
    </div>
  );
}
