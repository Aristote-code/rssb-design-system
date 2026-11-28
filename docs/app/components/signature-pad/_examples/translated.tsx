"use client";
import { SignaturePad } from "@/registry/ui/signature-pad";

/* Kinyarwanda: every word from text; the switch and buttons grow with it. */
export function Translated() {
  return (
    <div lang="rw">
      <SignaturePad
        label="Umukono wawe"
        hint="Mu gusinya wemeza ko amakuru atanzwe ari ukuri."
        text={{
          draw: "Shushanya",
          type: "Andika",
          placeholder: "Sinya hejuru y'umurongo",
          padLabel: "Aho usinyira. Kugira ngo usinye ukoresheje clavier, hitamo Andika",
          nameLabel: "Amazina yawe yose",
          undo: "Subiza inyuma",
          clear: "Siba",
          added: "Umukono wongewemo",
          cleared: "Umukono wasibwe",
        }}
        required
      />
    </div>
  );
}
