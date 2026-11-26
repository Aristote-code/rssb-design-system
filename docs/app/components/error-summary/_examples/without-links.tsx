import { ErrorSummary } from "@/registry/ui/error-summary";

/* Errors in an uploaded file have no field on the page: leave target out and each is plain text. */
export function RowsInTheFile() {
  return (
    <ErrorSummary
      description="No employees were added. Fix these rows in your file and upload it again."
      errors={[
        { message: "Row 4: the national ID has 15 digits. It needs 16" },
        { message: "Row 9: the gross salary is empty. Enter the amount in RWF" },
        { message: "Rows 12, 13 and 27: the start date is in the future" },
      ]}
    />
  );
}
