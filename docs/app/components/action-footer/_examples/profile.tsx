"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";

/* Member profile: one footer ends the whole settings form. */
export function ProfileSettings() {
  return (
    <form className="flex flex-col gap-24" onSubmit={(e) => e.preventDefault()}>
      <FormSection title="Contact details" description="We send statements and SMS reminders here" columns={2} layout="stacked">
        <Input label="Phone number" name="phone" type="tel" defaultValue="078 812 3456" />
        <Input label="Email" name="email" type="email" defaultValue="uwase.mutoni@example.rw" />
      </FormSection>
      <ActionFooter>
        <Button variant="outline">Cancel</Button>
        <Button type="submit">Save changes</Button>
      </ActionFooter>
    </form>
  );
}
