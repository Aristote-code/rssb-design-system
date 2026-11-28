import type { Metadata } from "next";
import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";

/** Test fixture (not in the nav, not indexed): every layout x columns, consecutive sections and long text, one per [data-case] cell, for tests/form-section.test.mjs. */
export const metadata: Metadata = { title: "Form section fixtures", robots: { index: false } };

export default function FormSectionFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 bg-page px-16 py-24 text-primary">
      <h1 className="m-0 text-heading-4">Form section fixtures</h1>
      <div data-case="side-1">
        <FormSection title="Bank account" description="We pay your pension into this account">
          <Input label="Bank name" name="bank" required />
          <Input label="Account number" name="account" required />
        </FormSection>
      </div>
      <div data-case="side-2">
        <FormSection title="Personal details" description="As on your national ID" columns={2}>
          <Input label="First name" name="first" required />
          <Input label="Last name" name="last" required />
          <Input label="National ID number" name="nid" required className="sm:col-span-2" />
        </FormSection>
      </div>
      <div data-case="stacked-1">
        <FormSection layout="stacked" title="Next of kin">
          <Input label="Full name" name="kin" required />
        </FormSection>
      </div>
      <div data-case="stacked-2">
        <FormSection layout="stacked" as="h3" title="Location" columns={2}>
          <Input label="District" name="district" required />
          <Input label="Sector" name="sector" required />
        </FormSection>
      </div>
      <div data-case="consecutive">
        <FormSection title="Employee">
          <Input label="Full name" name="c-name" required />
        </FormSection>
        <FormSection title="Employment" description="Used to work out the contribution">
          <Input label="Job title" name="c-job" required />
        </FormSection>
        <FormSection title="Contact">
          <Input label="Mobile number" type="tel" name="c-phone" required />
        </FormSection>
      </div>
      <div data-case="long" lang="fr">
        <FormSection title="Compte bancaire pour le versement mensuel de la pension de retraite" description="Le compte doit être à votre nom. Nous y versons votre pension le 25 de chaque mois.">
          <Input label="Numéro de compte" name="fr-account" required />
        </FormSection>
      </div>
    </main>
  );
}
