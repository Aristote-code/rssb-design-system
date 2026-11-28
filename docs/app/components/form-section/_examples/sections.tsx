"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";

/* Sections that follow each other are divided by a rule, 24 above and 24 below: no dividers of your own. */
export function RegisterEmployee() {
  const [saved, setSaved] = React.useState("");
  return (
    <form
      noValidate
      className="grid gap-32"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved("Employee registered. Their RSSB number will be sent by SMS.");
      }}
    >
      <div>
        <FormSection title="Employee" description="As on their national ID" columns={2}>
          <Input label="First name" name="firstName" required />
          <Input label="Last name" name="lastName" required />
          <Input label="National ID number" name="nationalId" inputMode="numeric" spellCheck={false} required className="sm:col-span-2" />
        </FormSection>
        <FormSection title="Employment" description="Used to work out the monthly contribution" columns={2}>
          <Input label="Job title" name="jobTitle" required />
          <Input label="Start date" hint="For example, 1 12 2026" name="startDate" required />
          <Input label="Gross monthly salary" hint="In Rwandan francs, before deductions" name="salary" inputMode="numeric" required />
          <Select label="Contract" name="contract" placeholder="Select a contract" required>
            <SelectItem value="permanent">Permanent</SelectItem>
            <SelectItem value="fixed">Fixed term</SelectItem>
            <SelectItem value="casual">Casual</SelectItem>
          </Select>
        </FormSection>
        <FormSection title="Contact" description="We send the employee's RSSB number here">
          <Input label="Mobile number" type="tel" name="phone" required />
          <Input label="Email address" type="email" name="email" />
        </FormSection>
      </div>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Register employee</Button>
        <p role="status" className="m-0 text-caption-regular text-secondary">
          {saved}
        </p>
      </div>
    </form>
  );
}
