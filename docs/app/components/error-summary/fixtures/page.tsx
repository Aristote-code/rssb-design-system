import type { Metadata } from "next";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { FieldTextProvider, Fieldset, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { FocusCase } from "./focus-case";

/** Test fixture (not in the nav, not indexed): every state and slot, one per [data-case] cell. */
export const metadata: Metadata = { title: "Error summary fixtures", robots: { index: false } };

const fr: Partial<FieldText> = { errorPrefix: "Erreur :", errorSummaryTitle: "Il y a un problème" };

export default function ErrorSummaryFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Error summary fixtures</h1>

      <div data-case="default" className="grid max-w-measure-narrow gap-24">
        <ErrorSummary
          id="fx-default"
          errors={[
            { target: "fx-member-id", message: "Enter your member ID as it appears on your card: 8 digits" },
            { target: "fx-dob-year", message: "Date of birth must include a year" },
            { target: "fx-district", message: "Enter your district" },
          ]}
        />
      </div>

      <div data-case="empty">
        <ErrorSummary id="fx-empty" errors={[]} />
      </div>

      <div data-case="no-target" className="max-w-measure-narrow">
        <ErrorSummary
          id="fx-no-target"
          description="No employees were added. Fix these rows in your file and upload it again."
          errors={[{ message: "Row 4: the national ID has 15 digits. It needs 16" }, { message: "Row 9: the gross salary is empty" }]}
        />
      </div>

      <div data-case="levels" className="grid max-w-measure-narrow gap-16">
        <ErrorSummary id="fx-level-2" errors={[{ target: "fx-member-id", message: "Level two" }]} />
        <ErrorSummary id="fx-level-3" headingLevel={3} errors={[{ target: "fx-member-id", message: "Level three" }]} />
        <ErrorSummary id="fx-level-4" headingLevel={4} errors={[{ target: "fx-member-id", message: "Level four" }]} />
      </div>

      <div data-case="title" className="max-w-measure-narrow">
        <ErrorSummary id="fx-title" title="Hari ikibazo" errors={[{ target: "fx-member-id", message: "Andika nimero yawe y'umunyamuryango" }]} />
      </div>

      <div data-case="translated" lang="fr" className="max-w-measure-narrow">
        <FieldTextProvider text={fr}>
          <ErrorSummary id="fx-translated" errors={[{ target: "fx-member-id", message: "Saisissez votre numéro de membre" }]} />
        </FieldTextProvider>
      </div>

      <div data-case="long" className="max-w-measure-narrow">
        <ErrorSummary
          id="fx-long"
          title="Il y a un problème avec les informations que vous avez saisies dans ce formulaire"
          errors={[
            {
              target: "fx-member-id",
              message: "Le numéro de la carte d'identité nationale de l'employé doit comporter 16 chiffres, sans espaces ni tirets entre les groupes de chiffres",
            },
          ]}
        />
      </div>

      <div data-case="focus" className="max-w-measure-narrow">
        <FocusCase />
      </div>

      {/* The targets, below enough fields that the page must scroll to reach them. */}
      <div data-case="targets" className="grid max-w-measure-narrow gap-24">
        {["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"].map((n) => (
          <Input key={n} label={`Filler field ${n}`} name={`filler${n}`} />
        ))}
        <Input id="fx-member-id" label="Member ID" hint="8 digits, on your RSSB membership card" error="Enter your member ID as it appears on your card: 8 digits" required name="memberId" inputMode="numeric" />
        {["Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen"].map((n) => (
          <Input key={n} label={`Filler field ${n}`} name={`filler${n}`} />
        ))}
        <Fieldset id="fx-dob" legend="Date of birth" hint="For example, 27 3 1985" required error="Date of birth must include a year">
          <div className="grid grid-cols-3 gap-16">
            <Input id="fx-dob-day" label="Day" name="dobDay" inputMode="numeric" defaultValue="27" invalid={false} />
            <Input id="fx-dob-month" label="Month" name="dobMonth" inputMode="numeric" defaultValue="3" invalid={false} />
            <Input id="fx-dob-year" label="Year" name="dobYear" inputMode="numeric" />
          </div>
        </Fieldset>
        {["Fifteen", "Sixteen", "Seventeen", "Eighteen"].map((n) => (
          <Input key={n} label={`Filler field ${n}`} name={`filler${n}`} />
        ))}
        <Input id="fx-district" label="District" error="Enter your district" required name="district" />
        {["Nineteen", "Twenty"].map((n) => (
          <Input key={n} label={`Filler field ${n}`} name={`filler${n}`} />
        ))}
      </div>
    </main>
  );
}
