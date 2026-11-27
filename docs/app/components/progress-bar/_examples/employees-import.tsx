import { Button } from "@/registry/ui/button";
import { ProgressBar } from "@/registry/ui/progress-bar";

export function EmployeesImport() {
  return (
    <div className="grid justify-items-start gap-16">
      <ProgressBar status="error" label="employees-december.csv" value={11} valueText="14 of 128 rows" hint="Row 14 has no national ID. Add it and import the file again" />
      <Button variant="outline" leadingIcon="document-upload">
        Import file again
      </Button>
    </div>
  );
}
