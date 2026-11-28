"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import { Input } from "@/registry/ui/input";

const SAVED = { phone: "078 123 4512", email: "eric.mugisha@gmail.com", address: "KG 11 Ave, Kigali" };
type Contact = typeof SAVED;

export function EditContactDetails() {
  const [open, setOpen] = React.useState(false);
  const [saved, setSaved] = React.useState<Contact>(SAVED);
  const [draft, setDraft] = React.useState<Contact>(SAVED);
  const [confirming, setConfirming] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const dirty = (Object.keys(draft) as (keyof Contact)[]).some((k) => draft[k] !== saved[k]);

  function close() {
    setOpen(false);
    setConfirming(false);
  }

  return (
    <div className="flex flex-col items-center gap-12">
      <Drawer
        open={open}
        onOpenChange={(next) => {
          /* Escape, the close button and dragging the sheet down all arrive here: ask first when there are changes. */
          if (!next && dirty && !confirming) return setConfirming(true);
          if (next) setDraft(saved);
          setOpen(next);
          setConfirming(false);
        }}
      >
        <DrawerTrigger>
          <Button variant="outline" leadingIcon="user-edit">
            Edit contact details
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          {confirming ? (
            <>
              <DrawerHeader icon="status-warning" iconTone="warning">
                <DrawerTitle>Discard your changes?</DrawerTitle>
                <DrawerDescription>Your new contact details will not be saved.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody />
              <DrawerFooter>
                <Button variant="outline" onClick={() => setConfirming(false)}>
                  Keep editing
                </Button>
                <Button variant="destructive-confirm" onClick={close}>
                  Discard changes
                </Button>
              </DrawerFooter>
            </>
          ) : (
            <form
              className="contents"
              onSubmit={(event) => {
                event.preventDefault();
                setSaved(draft);
                setMessage("Contact details saved");
                close();
              }}
            >
              <DrawerHeader icon="user-edit">
                <DrawerTitle>Contact details</DrawerTitle>
                <DrawerDescription>How RSSB reaches you about payments and claims.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <div className="flex flex-col gap-16">
                  <Input label="Phone number" type="tel" autoComplete="tel" required value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
                  <Input label="Email address" type="email" autoComplete="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  <Input label="Home address" autoComplete="street-address" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
                </div>
              </DrawerBody>
              <DrawerFooter>
                <Button type="button" variant="outline" onClick={() => (dirty ? setConfirming(true) : close())}>
                  Cancel
                </Button>
                <Button type="submit">
                  Save changes
                </Button>
              </DrawerFooter>
            </form>
          )}
        </DrawerContent>
      </Drawer>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {message}
      </p>
    </div>
  );
}
