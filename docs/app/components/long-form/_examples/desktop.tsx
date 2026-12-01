"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { DatePicker } from "@/registry/ui/date-picker";
import { DocumentItem } from "@/registry/ui/document-item";
import { ErrorSummary, useErrorSummary } from "@/registry/ui/error-summary";
import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { SectionNav } from "@/registry/ui/section-nav";
import { Select, SelectItem } from "@/registry/ui/select";
import { Textarea } from "@/registry/ui/textarea";
import { TimeInput } from "@/registry/ui/time-input";

/* L5 long sectioned form: one page people move around in (an injury investigation), so a SectionNav
   beside FormSections instead of wizard steps. It saves as the officer types: the status sits in
   the sticky ActionFooter's start. Submit is never disabled: on press, the ErrorSummary on top,
   each error under its field, and the sections with errors counted in the rail. */
export function InjuryInvestigation() {
  const summary = useErrorSummary();
  const [time, setTime] = React.useState("");
  const [account, setAccount] = React.useState("");
  const [saved, setSaved] = React.useState("Saved at 10:42");
  const [errors, setErrors] = React.useState<{ message: string; target: string }[]>([]);
  const errorFor = (id: string) => errors.find((e) => e.target === id)?.message;
  const touched = () => {
    setSaved("Saving…");
    window.setTimeout(() => setSaved("Saved at 10:43"), 600);
  };

  return (
    <>
      <PageHeader title="Accident investigation" description="Your answers are saved as you type." />
      <div className="grid grid-cols-[auto_1fr] gap-32">
        <SectionNav
          title="Report sections"
          label="Report sections"
          layout="vertical"
          items={[
            { id: "inv-accident", label: "The accident", icon: "calendar", count: errors.some((e) => e.target === "inv-time") ? 1 : undefined, countTone: "error" },
            { id: "inv-place", label: "The place", icon: "location" },
            { id: "inv-witnesses", label: "Witnesses", icon: "profile-2user" },
            { id: "inv-findings", label: "Findings", icon: "document-text", count: errors.some((e) => e.target === "inv-account") ? 1 : undefined, countTone: "error" },
            { id: "inv-documents", label: "Documents", icon: "folder" },
          ]}
          className="sticky top-24 w-sidenav-width self-start"
        />
        <form
          noValidate
          className="flex flex-col"
          onChange={touched}
          onSubmit={(e) => {
            e.preventDefault();
            const next = [
              ...(time ? [] : [{ message: "Enter the time of the accident", target: "inv-time" }]),
              ...(account.trim() ? [] : [{ message: "Say what happened, in your own words", target: "inv-account" }]),
            ];
            setErrors(next);
            if (next.length) summary.focus();
          }}
        >
          {errors.length > 0 && <ErrorSummary ref={summary.ref} headingLevel={3} errors={errors} className="mb-24" />}
          <FormSection id="inv-accident" as="h2" title="The accident" layout="stacked" columns={2}>
            <DatePicker required label="Date of the accident" defaultValue={new Date(2026, 9, 12)} />
            <TimeInput required id="inv-time" label="Time of the accident" value={time} onValueChange={(v) => setTime(v ?? "")} error={errorFor("inv-time")} />
          </FormSection>
          <FormSection id="inv-place" as="h2" title="The place" layout="stacked" columns={2}>
            <Input required label="Site" defaultValue="Kimihurura residential block C" />
            <Select required label="District" defaultValue="gasabo">
              <SelectItem value="gasabo">Gasabo</SelectItem>
              <SelectItem value="kicukiro">Kicukiro</SelectItem>
              <SelectItem value="nyarugenge">Nyarugenge</SelectItem>
            </Select>
          </FormSection>
          <FormSection id="inv-witnesses" as="h2" title="Witnesses" layout="stacked">
            <RadioGroup required legend="Did anyone see the accident?" defaultValue="yes" orientation="horizontal">
              <Radio value="yes" label="Yes" />
              <Radio value="no" label="No" />
            </RadioGroup>
            <Input label="Witness name" defaultValue="Nkurunziza Emmanuel" />
          </FormSection>
          <FormSection id="inv-findings" as="h2" title="Findings" layout="stacked">
            <Textarea required id="inv-account" label="What happened" hint="What the worker was doing, what failed, and why." rows={4} characterLimit={2000} value={account} onChange={(e) => setAccount(e.target.value)} error={errorFor("inv-account")} />
          </FormSection>
          <FormSection id="inv-documents" as="h2" title="Documents" layout="stacked">
            <ul role="list" className="m-0 grid list-none gap-8 p-0">
              <li>
                <DocumentItem status="to-upload" name="Police report" hint="PDF or photo, up to 5 MB" required accept=".pdf,image/*" maxSize={5 * 1024 * 1024} onUpload={touched} />
              </li>
              <li>
                <DocumentItem status="to-upload" name="Photos of the site" hint="Photos, up to 5 MB each" accept="image/*" maxSize={5 * 1024 * 1024} onUpload={touched} />
              </li>
              <li>
                <DocumentItem name="employer-accident-report.pdf" fileSize="PDF, 310 KB" date="13 Oct 2026" status="to-review" onView={() => {}} />
              </li>
              <li>
                <DocumentItem
                  name="hospital-discharge.jpg"
                  fileSize="JPG, 1.8 MB"
                  date="14 Oct 2026"
                  status="rejected"
                  note="The doctor's stamp cannot be read. Upload a clearer photo"
                  accept=".pdf,image/*"
                  maxSize={5 * 1024 * 1024}
                  onUpload={touched}
                  onView={() => {}}
                />
              </li>
            </ul>
          </FormSection>
          <ActionFooter position="sticky" start={<p role="status" className="m-0 text-caption-medium text-secondary">{saved}</p>}>
            <Button type="button" variant="outline">Close</Button>
            <Button type="submit">Submit report</Button>
          </ActionFooter>
        </form>
      </div>
    </>
  );
}
