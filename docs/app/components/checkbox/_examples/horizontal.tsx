import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function StatementFormats() {
  return (
    <CheckboxGroup legend="Which formats do you want your statement in?" name="formats" orientation="horizontal" required>
      <Checkbox value="pdf" label="PDF" />
      <Checkbox value="paper" label="Paper by post" />
    </CheckboxGroup>
  );
}
