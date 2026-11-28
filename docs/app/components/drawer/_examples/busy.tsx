"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import { Input } from "@/registry/ui/input";

/* Stands in for the RSSB service. */
const save = () => new Promise<void>((resolve) => setTimeout(resolve, 1800));

export function EmployerContact() {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    await save();
    setBusy(false);
    setOpen(false);
    setSaved(true);
  }

  return (
    <div className="flex flex-col items-center gap-12">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger>
          <Button variant="outline" leadingIcon="building">
            Edit contact person
          </Button>
        </DrawerTrigger>
        <DrawerContent dismissible={!busy}>
          <form onSubmit={submit} className="contents">
            <DrawerHeader icon="building">
              <DrawerTitle>Contact person</DrawerTitle>
              <DrawerDescription>Who RSSB contacts about Kigali Heights Ltd.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <div className="flex flex-col gap-16">
                <Input label="Full name" name="contactName" defaultValue="Uwimana Claudine" required disabled={busy} />
                <Input label="Email address" name="contactEmail" type="email" defaultValue="hr@kigaliheights.rw" required disabled={busy} />
                <Input label="Phone number" name="contactPhone" type="tel" defaultValue="078 555 0192" required disabled={busy} />
              </div>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose>
                <Button type="button" variant="outline" disabled={busy}>
                  Cancel
                </Button>
              </DrawerClose>
              <Button type="submit" loading={busy}>
                Save contact person
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {saved ? "Contact person saved" : ""}
      </p>
    </div>
  );
}
