import type { Metadata } from "next";
import { TextChange } from "@/registry/ui/text-change";

/** Test fixture (not in the nav, not indexed): each case in its own [data-case] cell. */
export const metadata: Metadata = { title: "Text change fixtures", robots: { index: false } };

export default function TextChangeFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-24 py-24">
      <h1>Text change fixtures</h1>
      <div data-case="both">
        <TextChange before="Questions? Call 4044 for help today." after="Help: call 4044 for help today." />
      </div>
      <div data-case="before">
        <TextChange show="before" before="KG 11 Ave, Kacyiru, Kigali" after="KG 17 Ave, Kimihurura, Kigali" />
      </div>
      <div data-case="after">
        <TextChange show="after" before="KG 11 Ave, Kacyiru, Kigali" after="KG 17 Ave, Kimihurura, Kigali" />
      </div>
      <div data-case="phrase">
        <TextChange before="Ask for the original receipt if the amount is questioned." after="The member sent the original receipt on 3 December." />
      </div>
      <div data-case="same">
        <TextChange before="Nothing changed here." after="Nothing changed here." />
      </div>
      <div data-case="translated">
        <TextChange lang="fr" text={{ before: "Avant", after: "Après", removed: "supprimé :", added: "ajouté :" }} before="Due le 15 décembre." after="Due le 20 décembre." />
      </div>
    </main>
  );
}
