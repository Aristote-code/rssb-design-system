"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CommentThread, type CommentThreadNote } from "@/registry/ui/comment-thread";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

export function NotesInDrawer() {
  const [notes, setNotes] = React.useState<CommentThreadNote[]>([
    { id: "d1", author: { id: "u-kamanzi", name: "Kamanzi Paul", role: "Compliance officer" }, time: "2 Dec", body: "Employer asked for 30 more days to pay the October surcharge.", internal: true },
  ]);
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="message-text">Notes (1)</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Notes</DrawerTitle>
          <DrawerDescription>Umucyo Builders Ltd · Employer number 1002 3456</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <CommentThread
            label="Notes on Umucyo Builders Ltd"
            size="sm"
            notes={notes}
            currentUserId="u-kamanzi"
            allowInternal
            onPost={(body, { internal }) => setNotes((n) => [{ id: `d${n.length + 2}`, author: { id: "u-kamanzi", name: "Kamanzi Paul", role: "Compliance officer" }, time: "Just now", body, internal }, ...n])}
            onEdit={(id, body) => setNotes((n) => n.map((x) => (x.id === id ? { ...x, body, edited: true } : x)))}
            onDelete={(id) => setNotes((n) => n.filter((x) => x.id !== id))}
          />
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
