"use client";

import * as React from "react";
import { CommentThread, type CommentThreadNote } from "@/registry/ui/comment-thread";

const ME = { id: "me", name: "Mugisha Patrick", role: "Claims officer" };

export function CommentCases() {
  const [notes, setNotes] = React.useState<CommentThreadNote[]>([
    { id: "a", author: ME, time: "10:42", dateTime: "2026-11-28T10:42", body: "Called the employer.", internal: true },
    { id: "b", author: { id: "other", name: "Ingabire Alice", role: "Medical adviser" }, time: "Yesterday", body: "Report matches the injury.", edited: true },
  ]);
  return (
    <>
      <div data-case="thread">
        <CommentThread
          label="Case notes"
          notes={notes}
          currentUserId="me"
          allowInternal
          onPost={(body, { internal }) => setNotes((n) => [{ id: `p${n.length}`, author: ME, time: "Just now", body, internal }, ...n])}
          onEdit={(id, body) => setNotes((n) => n.map((x) => (x.id === id ? { ...x, body, edited: true } : x)))}
          onDelete={(id) => setNotes((n) => n.filter((x) => x.id !== id))}
        />
      </div>
      <h2 className="m-0 text-highlight-medium text-primary">No notes</h2>
      <div data-case="empty">
        <CommentThread label="Empty notes" notes={[]} currentUserId="me" />
      </div>
      <div data-case="read-only">
        <CommentThread label="Messages" readOnly size="sm" currentUserId="me" notes={[{ id: "r", author: ME, time: "Today", body: "We have your summary." }]} />
      </div>
      <div data-case="rw" lang="rw">
        <CommentThread label="Inyandiko" currentUserId="me" text={{ post: "Ohereza inyandiko", edit: "Hindura", editNamed: (t) => `Hindura inyandiko yo ${t}` }} notes={[{ id: "w", author: ME, time: "Ejo", body: "Umukoresha yemeje ko impanuka yabereye ku kazi kandi ko yahise ajyanwa kwa muganga." }]} />
      </div>
    </>
  );
}
