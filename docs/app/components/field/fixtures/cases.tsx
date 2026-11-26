"use client";

import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { Fieldset, FieldsetReset, FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";
import { SearchField } from "@/registry/ui/search-field";
import { Textarea } from "@/registry/ui/textarea";
import { FieldPartsFixtures } from "./parts";

const fr = { optional: "(Facultatif)", errorPrefix: "Erreur :" };

/* Every form control's words in one provider (a client component: the count words are functions). */
const frAll: Partial<FieldText> = {
  ...fr,
  show: "Afficher",
  required: "(Obligatoire)",
  clearSearch: "Effacer la recherche",
  errorSummaryTitle: "Il y a un problème",
  characterCount: (n, limit) => `${n.toLocaleString("fr")}/${limit.toLocaleString("fr")}`,
  charactersRemaining: (n) => `Il vous reste ${n} caractères`,
  charactersTooMany: (n) => `Vous avez ${n} caractères en trop`,
  resendWait: "Vous pourrez demander un nouveau code dans {time}",
};

/** Client: fieldControlClasses() comes from a client module, so it is called on the client. */
export function FieldCases() {
  return (
    <main id="main" className="flex flex-col gap-40 py-24">
      <h1 className="text-heading-4 text-primary">Field fixtures</h1>

      <FieldPartsFixtures />

      <section aria-label="Fieldset" className="grid gap-24 sm:grid-cols-2">
        <div data-case="fieldset-error">
          <Fieldset id="fx-fs-error" legend="Date of birth" hint="For example, 27 3 1985" required error="Date of birth must include a year">
            <div className="grid grid-cols-3 gap-16">
              <Input id="fx-fs-day" label="Day" inputMode="numeric" defaultValue="27" invalid={false} />
              <Input id="fx-fs-month" label="Month" inputMode="numeric" defaultValue="3" invalid={false} />
              <Input id="fx-fs-year" label="Year" inputMode="numeric" />
            </div>
          </Fieldset>
        </div>
        <div data-case="fieldset-plain">
          <Fieldset id="fx-fs-plain" legend="Home address">
            <div className="grid gap-16">
              <Input id="fx-fs-district" label="District" />
            </div>
          </Fieldset>
        </div>
        <div data-case="fieldset-disabled">
          <Fieldset id="fx-fs-disabled" legend="Employer contact" hint="Your employer keeps these details up to date" disabled>
            <div className="grid gap-16">
              <Input id="fx-fs-employer" label="Employer name" defaultValue="Bank of Kigali" />
            </div>
          </Fieldset>
        </div>
        <div data-case="fieldset-necessity-group">
          <CheckboxGroup id="fx-fs-group" legend="Which documents have you attached?" name="docs" required>
            <Checkbox label="National ID" value="id" />
            <Checkbox label="Bank statement" value="bank" />
          </CheckboxGroup>
        </div>
        <div data-case="fieldset-reset">
          <Fieldset id="fx-fs-reset" legend="Employer" required error="Enter the employer's TIN">
            <div className="grid gap-16">
              <Input id="fx-fs-in-group" label="Employer TIN" inputMode="numeric" />
              <FieldsetReset>
                <Input id="fx-fs-reset-required" label="Contact phone number" type="tel" required />
                <Input id="fx-fs-reset-optional" label="Contact email address" type="email" />
              </FieldsetReset>
            </div>
          </Fieldset>
        </div>
        <div data-case="fieldset-reset-disabled">
          <Fieldset id="fx-fs-reset-disabled" legend="Employer contact (locked)" disabled>
            <FieldsetReset>
              <Input id="fx-fs-reset-locked" label="Contact phone number" type="tel" defaultValue="0788 123 456" />
            </FieldsetReset>
          </Fieldset>
        </div>
        <div data-case="one-provider" className="sm:col-span-2">
          <FieldTextProvider text={frAll}>
            <div lang="fr" className="grid gap-16">
              <ErrorSummary errors={[{ target: "fx-one-password", message: "Saisissez votre mot de passe" }]} />
              <Input id="fx-one-password" label="Mot de passe" type="password" defaultValue="secret" />
              <CheckboxGroup legend="Documents joints" name="fxOneDocs" required>
                <Checkbox label="Carte d'identité" value="id" />
                <Checkbox label="Aucun de ces documents" value="none" exclusive />
              </CheckboxGroup>
              <SearchField label="Rechercher des membres" placeholder="Numéro ou nom" defaultValue="Uwase" landmark={false} />
              <Textarea label="Motif" characterLimit={20} defaultValue="Bonjour" />
              <OtpInput label="Code" resend={<OtpResend wait={45} onResend={() => Promise.resolve()} />} />
            </div>
          </FieldTextProvider>
        </div>
        <div data-case="translated">
          <FieldTextProvider text={fr}>
            <div lang="fr" className="grid gap-16">
              <Input id="fx-fr-required" label="Numéro de membre" required error="Saisissez votre numéro de membre" />
              <Input id="fx-fr-optional" label="Adresse e-mail" type="email" />
            </div>
          </FieldTextProvider>
        </div>
      </section>
    </main>
  );
}
