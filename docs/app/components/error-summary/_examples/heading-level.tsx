import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

/* A form inside a section with its own h2: the summary's heading is an h3. */
export function AddDependant() {
  return (
    <section aria-labelledby="level-dependant" className="grid gap-24">
      <h2 id="level-dependant" className="m-0 text-heading-4 text-primary">
        Add a dependant
      </h2>
      <ErrorSummary
        headingLevel={3}
        errors={[
          { target: "level-name", message: "Enter the full name of your dependant" },
          { target: "level-id", message: "Enter the birth certificate number or national ID of your dependant" },
        ]}
      />
      <Input id="level-name" label="Full name" error="Enter the full name of your dependant" required name="dependantName" />
      <Input
        id="level-id"
        label="Birth certificate number or national ID"
        error="Enter the birth certificate number or national ID of your dependant"
        required
        name="dependantId"
        spellCheck={false}
      />
    </section>
  );
}
