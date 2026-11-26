import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function MaternityDocuments() {
  return (
    <section aria-labelledby="documents-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h3 id="documents-title" className="m-0 text-content-bold text-primary">
        Maternity leave claim
      </h3>
      <CheckboxGroup
        legend="Which documents have you attached?"
        hint="Tick each one you have uploaded. We need the first three to start your claim."
        name="attached"
        defaultValue={["id", "birth"]}
        hideNecessity
      >
        <Checkbox value="id" label="Copy of your national ID" />
        <Checkbox value="birth" label="Birth certificate of the child" description="Issued by the sector office" />
        <Checkbox value="leave" label="Letter from your employer confirming your leave dates" />
        <Checkbox value="bank" label="Bank statement showing your account number" description="Only if your account has changed since your last claim" />
      </CheckboxGroup>
    </section>
  );
}
