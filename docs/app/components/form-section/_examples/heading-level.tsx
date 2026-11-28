import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";

/* as: the heading element by the page outline. Under a section h2, the form sections are h3. */
export function ClaimSections() {
  return (
    <section aria-labelledby="claim-heading" className="grid gap-24">
      <h2 id="claim-heading" className="m-0 text-feature-bold text-primary">
        Maternity leave claim
      </h2>
      <div>
        <FormSection as="h3" title="Leave dates">
          <Input label="First day of leave" hint="For example, 5 1 2027" name="leaveStart" required />
          <Input label="Expected date of birth" name="dueDate" required />
        </FormSection>
        <FormSection as="h3" title="Medical certificate" description="From the facility that is following your pregnancy">
          <Input label="Certificate number" name="certificate" spellCheck={false} required />
        </FormSection>
      </div>
    </section>
  );
}
