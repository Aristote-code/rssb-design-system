"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { FileUpload } from "@/registry/ui/file-upload";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { FormWizard } from "@/registry/ui/form-wizard";

const STEPS = [{ label: "Upload payroll" }, { label: "Fix errors" }, { label: "Review and submit" }];
const ROW_ERRORS = [
  { row: 7, name: "Mukeshimana Aline", problem: "The National ID has 15 digits; it needs 16" },
  { row: 19, name: "Habimana Eric", problem: "The salary is empty" },
];

/* The Fix errors step on a phone: the Stepper shrinks to "Step 2 of 3", the ErrorSummary counts the
   rows and links to them, the rows that failed are in the Table with their row number and reason, and the
   corrected file goes in the same step. */
export function DeclarationFixPhone() {
  return (
    <FormWizard
      title="November 2026 declaration"
      steps={STEPS}
      current={2}
      stepTitle="Fix errors"
      stepperText={{ label: "Steps of the November declaration" }}
      footer={
        <ActionFooter position="sticky" align="between">
          <Button variant="outline" leadingIcon="arrow-left">Back</Button>
          <Button trailingIcon="arrow-right">Continue</Button>
        </ActionFooter>
      }
    >
      <div className="flex flex-col gap-24">
        <ErrorSummary
          title="2 rows need fixing"
          errors={[{ message: "See the 2 rows and what to fix in each", target: "phone-rows-with-errors" }]}
        />
        <Table id="phone-rows-with-errors" tabIndex={-1}>
          <TableCaption visuallyHidden>Rows with errors</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Row</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>What to fix</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROW_ERRORS.map((e) => (
              <TableRow key={e.row}>
                <TableCell>{e.row}</TableCell>
                <TableCell primary>{e.name}</TableCell>
                <TableCell>{e.problem}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <FileUpload label="Corrected payroll file" hint="CSV or XLSX, up to 5 MB" accept=".csv,.xlsx" maxSize={5 * 1024 * 1024} />
      </div>
    </FormWizard>
  );
}
