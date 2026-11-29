"use client";

import * as React from "react";
import { CommentThread, type CommentThreadNote } from "@/registry/ui/comment-thread";

export function NoNotes() {
  const [notes, setNotes] = React.useState<CommentThreadNote[]>([]);
  return (
    <CommentThread
      label="Case notes"
      notes={notes}
      currentUserId="u-uwase"
      onPost={(body) => setNotes((n) => [{ id: `n${n.length + 1}`, author: { id: "u-uwase", name: "Uwase Aline", role: "Investigator" }, time: "Just now", body }, ...n])}
    />
  );
}
