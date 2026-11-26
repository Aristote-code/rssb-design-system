import { FieldTextProvider } from "@/registry/ui/field";
import { SearchField } from "@/registry/ui/search-field";

/* Every word is the product's own, from its translation files: label, placeholder and the submit
   Button's label on the field, Clear's name (clearSearch) in the FieldTextProvider that translates
   every form control. Set lang on the passage. The labels show here so the two languages can be
   compared; a hidden label is translated the same way. */
export function SearchMembersTranslated() {
  return (
    <div className="grid gap-24">
      <FieldTextProvider text={{ clearSearch: "Effacer la recherche" }}>
        <div lang="fr">
          <SearchField label="Rechercher des membres" hideLabel={false} placeholder="Numéro de membre ou nom" name="q" defaultValue="Uwase" />
        </div>
      </FieldTextProvider>
      <FieldTextProvider text={{ clearSearch: "Siba ibyo washakishije" }}>
        <div lang="rw">
          <SearchField label="Shakisha abanyamuryango" hideLabel={false} placeholder="Nimero y'umunyamuryango cyangwa izina" name="q" defaultValue="Uwase" />
        </div>
      </FieldTextProvider>
    </div>
  );
}
