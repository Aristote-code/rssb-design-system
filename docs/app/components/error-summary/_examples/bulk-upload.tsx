"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/registry/ui/error-summary";
import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

/* A staff tool: an employer's file of 120 employees was read, 117 rows were added, and the three
   rows with mistakes are shown as small forms to fix here, one Fieldset per row. */
type Column = "nationalId" | "gross";
type Row = { row: number; name: string; nationalId: string; gross: string };
type RowErrors = Partial<Record<Column, string>>;

const MESSAGES = {
  nationalId: (r: Row) => `Row ${r.row}, ${r.name}: national ID must be 16 digits`,
  gross: (r: Row) => `Row ${r.row}, ${r.name}: enter the gross salary as a whole number of RWF, like 350 000`,
};

function checkRow(r: Row): RowErrors {
  return {
    nationalId: !/^\d{16}$/.test(r.nationalId.replace(/\s/g, "")) ? MESSAGES.nationalId(r) : undefined,
    gross: !/^\d[\d ]*$/.test(r.gross.trim()) ? MESSAGES.gross(r) : undefined,
  };
}

const UPLOADED: Row[] = [
  { row: 4, name: "Mugisha Eric", nationalId: "119908004567123", gross: "420 000" },
  { row: 9, name: "Ingabire Diane", nationalId: "1198870012345678", gross: "" },
  { row: 27, name: "Habimana Jean", nationalId: "11987", gross: "380 000 RWF" },
];

export function FixUploadedRows() {
  const base = React.useId();
  const id = (row: number, col: Column) => `${base}-row${row}-${col}`;
  const summary = useErrorSummary();
  const [rows, setRows] = React.useState<Row[]>(UPLOADED);
  const [errors, setErrors] = React.useState<RowErrors[]>(() => UPLOADED.map(checkRow));
  const [added, setAdded] = React.useState(false);

  // Row by row, then column by column: the order of the fields on the page.
  const list: ErrorSummaryError[] = rows.flatMap((r, i) =>
    (["nationalId", "gross"] as Column[]).filter((c) => errors[i][c]).map((c) => ({ target: id(r.row, c), message: errors[i][c] })),
  );

  const change = (i: number, col: Column) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = rows.map((r, j) => (j === i ? { ...r, [col]: event.target.value } : r));
    setRows(next);
    setAdded(false);
    const fresh = checkRow(next[i]);
    setErrors((e) => e.map((er, j) => (j === i ? { nationalId: er.nationalId && fresh.nationalId, gross: er.gross && fresh.gross } : er)));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = rows.map(checkRow);
    setErrors(next);
    const failed = next.some((e) => e.nationalId || e.gross);
    setAdded(!failed);
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} description="117 of 120 employees were added. Fix these rows here and add them." errors={list} />
      {rows.map((r, i) => (
        <Fieldset key={r.row} legend={`Row ${r.row}: ${r.name}`} hideNecessity>
          <div className="grid gap-16 sm:grid-cols-2">
            <Input
              id={id(r.row, "nationalId")}
              label="National ID number"
              error={errors[i].nationalId}
              name={`row${r.row}-nationalId`}
              inputMode="numeric"
              spellCheck={false}
              value={r.nationalId}
              onChange={change(i, "nationalId")}
            />
            <Input
              id={id(r.row, "gross")}
              label="Gross salary in RWF"
              error={errors[i].gross}
              name={`row${r.row}-gross`}
              inputMode="numeric"
              trailingText="RWF"
              value={r.gross}
              onChange={change(i, "gross")}
            />
          </div>
        </Fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Add the {rows.length} employees</Button>
        <p role="status" className="text-content-regular text-success">
          {added ? `All 120 employees are added.` : ""}
        </p>
      </div>
    </form>
  );
}
