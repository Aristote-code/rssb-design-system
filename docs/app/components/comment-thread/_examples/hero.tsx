"use client";

import * as React from "react";
import { CommentThread, type CommentThreadNote } from "@/registry/ui/comment-thread";

const START: CommentThreadNote[] = [
  {
    id: "n3",
    author: { id: "u-mugisha", name: "Mugisha Patrick", role: "Claims officer" },
    time: "10:42",
    dateTime: "2026-11-28T10:42",
    body: "Called the employer. They confirm the accident happened on site during the shift.",
    internal: true,
  },
  {
    id: "n2",
    author: { id: "u-ingabire", name: "Ingabire Alice", role: "Medical adviser" },
    time: "Yesterday",
    dateTime: "2026-11-27",
    body: "Medical report matches the injury declared. Recommend 15% permanent incapacity.",
    internal: true,
  },
  {
    id: "n1",
    author: { id: "u-mugisha", name: "Mugisha Patrick", role: "Claims officer" },
    time: "25 Nov",
    dateTime: "2026-11-25",
    body: "Asked the member for the hospital discharge summary.",
    edited: true,
  },
];

export function CaseNotes() {
  const [notes, setNotes] = React.useState(START);
  return (
    <CommentThread
      label="Case notes"
      notes={notes}
      currentUserId="u-mugisha"
      allowInternal
      onPost={(body, { internal }) =>
        setNotes((n) => [{ id: `n${Date.now()}`, author: { id: "u-mugisha", name: "Mugisha Patrick", role: "Claims officer" }, time: "Just now", body, internal }, ...n])
      }
      onEdit={(id, body) => setNotes((n) => n.map((x) => (x.id === id ? { ...x, body, edited: true } : x)))}
      onDelete={(id) => setNotes((n) => n.filter((x) => x.id !== id))}
    />
  );
}
