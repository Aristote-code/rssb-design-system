"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { FileUpload, FileUploadItem } from "@/registry/ui/file-upload";
import { FormWizard } from "@/registry/ui/form-wizard";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/registry/ui/modal";
import { SummaryTotal } from "@/registry/ui/summary-total";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const STEPS = [{ label: "Upload payroll" }, { label: "Fix errors" }, { label: "Review and submit" }];
const ROW_ERRORS = [
  { row: 7, name: "Mukeshimana Aline", problem: "The National ID has 15 digits; it needs 16" },
  { row: 19, name: "Habimana Eric", problem: "The salary is empty" },
];

/* L5 wizard, page-level declaration: upload the payroll file, see every row that failed with its
   row number and the reason, fix it by uploading a corrected file (or declare without those rows),
   review the totals, submit in a Modal, then the Confirmation with the amount to pay. */
export function NovemberDeclaration() {
  const [step, setStep] = React.useState(1);
  const [fixed, setFixed] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  if (sent)
    return (
      <Confirmation
        titleAs="h2"
        title="November declaration submitted"
        description="Umucyo Builders Ltd declared 24 employees and RWF 2,184,000 in contributions."
        reference="DCL-2026-11-00418"
        nextSteps={["Pay RWF 2,184,000 by 15 December 2026 to avoid a penalty."]}
        actions={<Button asChild><a href="#payments">Pay contributions</a></Button>}
      />
    );

  const footer = (
    <ActionFooter position="sticky" align="between">
      {step > 1 ? <Button variant="outline" leadingIcon="arrow-left" onClick={() => setStep(step - 1)}>Back</Button> : <span />}
      {step < 3 ? (
        <Button trailingIcon="arrow-right" onClick={() => setStep(step + 1)}>Continue</Button>
      ) : (
        <Button onClick={() => setConfirming(true)}>Submit declaration</Button>
      )}
    </ActionFooter>
  );

  return (
    <>
      <FormWizard
        title="November 2026 declaration"
        description="Due by 15 December 2026."
        steps={STEPS}
        current={step}
        onStepSelect={setStep}
        stepTitle={STEPS[step - 1].label}
        saveExit={<Button variant="tertiary" leadingIcon="save-2">Save and exit</Button>}
        footer={footer}
        stepperText={{ label: "Declaration steps" }}
      >
        {step === 1 && (
          <FileUpload label="Payroll file" hint="CSV or XLSX from the RSSB template, up to 5 MB. One row per employee." required accept=".csv,.xlsx" maxSize={5 * 1024 * 1024}>
            <FileUploadItem name={fixed ? "payroll-nov-2026-corrected.xlsx" : "payroll-nov-2026.xlsx"} size={48230} fileType="spreadsheet" status="complete" onRemove={() => {}} />
          </FileUpload>
        )}
        {step === 2 &&
          (fixed ? (
            <p role="status" className="m-0 text-content-regular text-primary">All 24 rows are correct. Continue to review the totals.</p>
          ) : (
            <div className="flex flex-col gap-24">
              <ErrorSummary
                title="2 rows need fixing"
                description="Fix them in your file and upload it again, or declare the 22 correct rows now and the other 2 later."
                errors={ROW_ERRORS.map((e) => ({ message: `Row ${e.row}, ${e.name}: ${e.problem}` }))}
              />
              <Table>
                <TableCaption visuallyHidden>Rows with errors</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Row</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>What to fix</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROW_ERRORS.map((e) => (
                    <TableRow key={e.row}>
                      <TableCell>{e.row}</TableCell>
                      <TableCell primary>{e.name}</TableCell>
                      <TableCell>{e.problem}</TableCell>
                      <TableCell>
                        <Badge variant="error" showIcon>Error</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex flex-wrap gap-12">
                <Button variant="secondary" leadingIcon="document-upload" onClick={() => setFixed(true)}>Upload corrected file</Button>
                <Button variant="outline" leadingIcon="document-download">Download rows with errors</Button>
              </div>
            </div>
          ))}
        {step === 3 && (
          <SummaryTotal
            title="What you declare"
            titleAs="h3"
            items={[
              { label: "Employees", value: "24" },
              { label: "Gross salaries", value: "RWF 14,560,000" },
              { label: "Pension, 6%", value: "RWF 873,600" },
              { label: "Occupational hazards, 2%", value: "RWF 291,200" },
              { label: "Maternity leave, 0.6%", value: "RWF 87,360" },
              { label: "Medical scheme, 7.5%", value: "RWF 931,840" },
            ]}
            label="Contributions to pay"
            value="RWF 2,184,000"
          />
        )}
      </FormWizard>

      <Modal open={confirming} onOpenChange={setConfirming}>
        <ModalContent size="md">
          <ModalHeader icon="document-upload">
            <ModalTitle>Submit the November declaration?</ModalTitle>
            <ModalDescription>24 employees, RWF 2,184,000 in contributions. After you submit, changes need a correction request.</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button type="button" variant="outline">Cancel</Button>
            </ModalClose>
            <Button
              onClick={() => {
                setConfirming(false);
                setSent(true);
              }}
            >
              Submit declaration
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
