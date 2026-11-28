"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function AddDependant() {
  const [open, setOpen] = React.useState(false);
  const [errors, setErrors] = React.useState<{ name?: string; relationship?: string }>({});
  const [added, setAdded] = React.useState<string>();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("fullName") ?? "").trim();
    const relationship = String(data.get("relationship") ?? "");
    const next = {
      name: name ? undefined : "Enter the dependant's full name, as on their ID or birth certificate",
      relationship: relationship ? undefined : "Choose how the dependant is related to you",
    };
    setErrors(next);
    if (next.name || next.relationship) return;
    setAdded(name);
    setOpen(false);
  }

  return (
    <div className="flex flex-col items-center gap-12">
      <Drawer
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setErrors({});
        }}
      >
        <DrawerTrigger>
          <Button leadingIcon="user-add">Add dependant</Button>
        </DrawerTrigger>
        <DrawerContent>
          <form noValidate onSubmit={submit} className="contents">
            <DrawerHeader icon="user-add">
              <DrawerTitle>Add dependant</DrawerTitle>
              <DrawerDescription>Cover your spouse or child on your medical scheme.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <div className="flex flex-col gap-16">
                <Input label="Full name" name="fullName" autoComplete="off" required error={errors.name} />
                <RadioGroup legend="Relationship" name="relationship" required error={errors.relationship} orientation="horizontal">
                  <Radio value="spouse" label="Spouse" />
                  <Radio value="child" label="Child" />
                </RadioGroup>
                <Input label="National ID or birth certificate number" name="idNumber" inputMode="numeric" hint="16 digits" />
              </div>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DrawerClose>
              <Button type="submit">Add dependant</Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {added ? `${added} added as a dependant` : ""}
      </p>
    </div>
  );
}
