"use client";
import { RichTextEditor } from "@/registry/ui/rich-text-editor";

/* Kinyarwanda: the toolbar words grow, and wrap if they must. */
export function Translated() {
  return (
    <div lang="rw">
      <RichTextEditor
        label="Igitekerezo cy'umukozi"
        hint="Ibyo wagenzuye n'ibyo umunyamuryango agomba gukora."
        text={{
          toolbar: "Imiterere",
          bold: "Inyuguti zibyibushye",
          italic: "Inyuguti ziberamye",
          bulletList: "Urutonde",
          numberedList: "Nimero",
          bulletListLabel: "Urutonde rw'utudomo",
          numberedListLabel: "Urutonde rwa nimero",
          link: "Ihuza",
          linkAddress: "Aderesi y'ihuza",
          applyLink: "Shyiraho ihuza",
          removeLink: "Kuraho ihuza",
          cancel: "Hagarika",
        }}
        characterLimit={1000}
        rows={4}
        required
      />
    </div>
  );
}
