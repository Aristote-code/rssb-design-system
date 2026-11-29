import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { NotesInDrawer } from "./_examples/drawer";
import { NoNotes } from "./_examples/empty";
import { CaseNotes } from "./_examples/hero";
import { MemberView } from "./_examples/read-only";
import { NotesRw } from "./_examples/translated";
import { NotesFr } from "./_examples/translated-fr";

export const metadata: Metadata = { title: "Comment thread" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "comment-thread", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").trimEnd();
}

const usageCode = `"use client";
import { CommentThread, type CommentThreadNote } from "@/components/ui/comment-thread";

export function CaseNotes({ notes, me, add, change, remove }: { notes: CommentThreadNote[]; me: string; add: (body: string, o: { internal: boolean }) => void; change: (id: string, body: string) => void; remove: (id: string) => void }) {
  return <CommentThread label="Case notes" notes={notes} currentUserId={me} allowInternal onPost={add} onEdit={change} onDelete={remove} />;
}`;

export default function CommentThreadPage() {
  const examples: ComponentExample[] = [
    {
      id: "empty",
      title: "No notes yet",
      notes: ["An EmptyState with the no-messages illustration under the composer. Post a note to see it appear."],
      code: source("empty"),
      render: (
        <ExampleWidth id="empty" width="form">
          <NoNotes />
        </ExampleWidth>
      ),
    },
    {
      id: "read-only",
      title: "Read only",
      notes: [<><Code>readOnly</Code> leaves out the composer and Edit and Delete: a member reading messages on a claim, a closed case. <Code>size=&quot;sm&quot;</Code> for a side panel or a phone.</>],
      code: source("read-only"),
      render: (
        <ExampleWidth id="read-only" width="form">
          <MemberView />
        </ExampleWidth>
      ),
    },
    {
      id: "drawer",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Compliance officer: notes in a Drawer",
      notes: ["Notes on an employer, beside the account. Delete asks in place, under the note, because nothing may open on top of a Drawer."],
      code: source("drawer"),
      render: (
        <ExampleWidth id="drawer">
          <NotesInDrawer />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [<><Code>text</Code> gives every word from the translation files.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <NotesRw />
        </ExampleWidth>
      ),
    },
    {
      id: "translated-fr",
      title: "French",
      code: source("translated-fr"),
      render: (
        <ExampleWidth id="translated-fr" width="form">
          <NotesFr />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="comment-thread"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <CaseNotes />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/cases/[id]/notes.tsx",
        code: usageCode,
        intro: "Use a Comment thread for the notes people write on a case, a claim or an employer's account: who wrote what and when, a box to add one, and Edit and Delete on your own. Staff-only notes carry the Internal badge.",
        guidance: [
          "What happened to the record (status changes, documents, payments) is a Timeline; notes people write are a Comment thread.",
          "Newest first, the composer on top.",
          "allowInternal where members or employers can read the case; every note they cannot see says Internal.",
          "A note is plain words: no formatting, no attachments (add files as documents on the record).",
        ],
      }}
      examples={examples}
    />
  );
}
