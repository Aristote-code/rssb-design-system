"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { SectionNav } from "@/registry/ui/section-nav";
import { Select, SelectItem } from "@/registry/ui/select";

/* L5 long form below 1024: the SectionNav is a row above the form (layout="auto" does this on its
   own; horizontal pins it in this preview), fields in one column, the saved status and the actions
   in the sticky footer. */
export function EmployerRegistrationPhone() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Register your company" description="Your answers are saved as you type." />
      <SectionNav
        label="Registration sections"
        layout="horizontal"
        items={[
          { id: "reg-company", label: "Company" },
          { id: "reg-address", label: "Address" },
          { id: "reg-contact", label: "Contact person" },
        ]}
      />
      <form className="flex flex-col" onSubmit={(e) => e.preventDefault()}>
        <FormSection id="reg-company" as="h3" title="Company" layout="stacked">
          <Input required label="Company name" defaultValue="Umucyo Builders Ltd" />
          <Input required label="TIN" inputMode="numeric" defaultValue="103445829" />
        </FormSection>
        <FormSection id="reg-address" as="h3" title="Address" layout="stacked">
          <Select required label="District" defaultValue="gasabo">
            <SelectItem value="gasabo">Gasabo</SelectItem>
            <SelectItem value="kicukiro">Kicukiro</SelectItem>
          </Select>
        </FormSection>
        <ActionFooter position="sticky" start={<p role="status" className="m-0 text-caption-medium text-secondary">Saved at 10:42</p>}>
          <Button type="submit">Submit registration</Button>
        </ActionFooter>
      </form>
    </div>
  );
}
