"use client";

/**
 * RSSB CommentThread: the notes people write on a case, a claim or an employer's account, with a
 * box to add one. Who wrote it, when, what it says, whether only RSSB staff can see it, and Edit and
 * Delete on your own notes.
 *
 *   composer   a Textarea ("Add a note", 3 lines, growing to 8) with the Post note Button (md) under
 *              it; with allowInternal, a Checkbox "Only RSSB staff can see this note" before the
 *              Button. An empty note gets the error "Enter a note before posting"
 *   notes      an RSSB Timeline (size sm or md, newest first): each note a TimelineItem with the
 *              author's Avatar, their name (and role) as the title, the time, an "Internal" Badge on a
 *              staff-only note, " · Edited" after the time once changed, and the words in a
 *              TimelineComment (bg-subtle box)
 *   own notes  Edit and Delete as link Buttons (sm) under the note. Edit swaps the words for a
 *              Textarea with Save note and Cancel; Delete asks first in place, under the note
 *              ("Delete note? ... This cannot be undone." with destructive-confirm "Delete note" and
 *              Keep note, which takes focus), so it works the same in a page and in a Drawer, where
 *              nothing may open on top
 *   empty      an EmptyState (sm) with the no-messages illustration: "No notes yet"
 *
 * A comment thread is a Timeline of notes plus writing: it reuses Timeline, TimelineItem and
 * TimelineComment unchanged and adds the composer and the edit and delete flow. Atlassian's comment
 * pattern (avatar, name, time, Edit and Delete under your own) shaped the anatomy.
 *
 * Needs: timeline.tsx, textarea.tsx, checkbox.tsx, button.tsx, badge.tsx, empty-state.tsx
 * and the no-messages illustration, field.tsx, avatar.tsx, featured-icon.tsx, icon.tsx and
 * icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs),
 * Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { NoMessagesIllustration } from "../illustrations/no-messages";
import { Badge } from "./badge";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { EmptyState } from "./empty-state";
import { Textarea } from "./textarea";
import { Timeline, TimelineComment, TimelineItem, type TimelineSize } from "./timeline";

/** md (default): 40 avatars, on a page. sm: 32, in a Drawer, a side panel or a phone. The Timeline's sizes. */
export type CommentThreadSize = "sm" | "md";
const timelineSize: Record<CommentThreadSize, TimelineSize> = { sm: "sm", md: "md" };

/** One note: who wrote it, when, its words, and whether only staff can see it. */
export type CommentThreadNote = {
  /** Unique: given back to onEdit and onDelete. */
  id: string;
  /** The author: their name (for the Avatar and the title), their id (to find your own notes) and, for staff, their role. */
  author: { id: string; name: string; role?: string };
  /** When, as people read it: "10:42", "Yesterday", "12 Nov 2026". */
  time: string;
  /** The machine-readable time for the <time> element: "2026-11-28T10:42". */
  dateTime?: string;
  /** The words, as written (line breaks kept). */
  body: string;
  /** Only RSSB staff can see it: shows the "Internal" Badge. */
  internal?: boolean;
  /** Changed after it was posted: " · Edited" after the time. */
  edited?: boolean;
};

/** Every word the thread prints or announces, from the translation files; English by default. */
export type CommentThreadText = {
  composerLabel: string;
  composerHint: string;
  post: string;
  emptyError: string;
  internalOption: string;
  internal: string;
  edited: string;
  edit: string;
  delete: string;
  /** The names of Edit and Delete, which start with their visible word: "Edit note from 10:42". */
  editNamed: (time: string) => string;
  deleteNamed: (time: string) => string;
  editLabel: string;
  save: string;
  cancel: string;
  deleteTitle: string;
  deleteDescription: string;
  deleteConfirm: string;
  keep: string;
  emptyTitle: string;
  emptyDescription: string;
  /** Announced after a post, an edit or a delete. */
  posted: string;
  saved: string;
  deleted: string;
};

export const defaultCommentThreadText: CommentThreadText = {
  composerLabel: "Add a note",
  composerHint: "What you found, decided or asked for",
  post: "Post note",
  emptyError: "Enter a note before posting",
  internalOption: "Only RSSB staff can see this note",
  internal: "Internal",
  edited: "Edited",
  edit: "Edit",
  delete: "Delete",
  editNamed: (time) => `Edit note from ${time}`,
  deleteNamed: (time) => `Delete note from ${time}`,
  editLabel: "Edit your note",
  save: "Save note",
  cancel: "Cancel",
  deleteTitle: "Delete note?",
  deleteDescription: "It is removed for everyone. This cannot be undone.",
  deleteConfirm: "Delete note",
  keep: "Keep note",
  emptyTitle: "No notes yet",
  emptyDescription: "Notes you and your colleagues add appear here, newest first.",
  posted: "Note posted",
  saved: "Note saved",
  deleted: "Note deleted",
};

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the "Edited" mark after the time
 * and the delete question.
 * The note, its author and time and the composer take their colours from Timeline,
 * Textarea, Badge and Button.
 */
const colours = {
  edited: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  question: {
    bg: "bg-surface",
    fg: "text-primary",
  },
};

export type CommentThreadProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> & {
  /** The notes, newest first. */
  notes: CommentThreadNote[];
  /** The person signed in: their own notes get Edit and Delete. */
  currentUserId?: string;
  /** Called with the words (trimmed) and whether the note is internal when Post note is pressed with a note. Add the note to notes. */
  onPost?: (body: string, options: { internal: boolean }) => void;
  /** Called with the note's id and its new words when Save note is pressed. */
  onEdit?: (id: string, body: string) => void;
  /** Called with the note's id once the deletion is confirmed. */
  onDelete?: (id: string) => void;
  /** Shows the "Only RSSB staff can see this note" Checkbox in the composer (staff tools where members can read the case). */
  allowInternal?: boolean;
  /** Leaves out the composer: a read-only thread (a member's view, a closed case). */
  readOnly?: boolean;
  /** md (default): 40 avatars, on a page. sm: 32, in a Drawer or a side panel. */
  size?: CommentThreadSize;
  /** The name of the list of notes: "Case notes". */
  label: string;
  /** The words, from the translation files. */
  text?: Partial<CommentThreadText>;
};

/** Notes on a record, newest first, with a box to add one and Edit and Delete on your own. */
export const CommentThread = React.forwardRef<HTMLDivElement, CommentThreadProps>(function CommentThread(
  { notes, currentUserId, onPost, onEdit, onDelete, allowInternal = false, readOnly = false, size = "md", label, text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultCommentThreadText, ...textProp };
  const auto = React.useId().replace(/:/g, "");
  const [draft, setDraft] = React.useState("");
  const [internal, setInternal] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const [editing, setEditing] = React.useState<string | null>(null);
  const [editDraft, setEditDraft] = React.useState("");
  const [editError, setEditError] = React.useState<string>();
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const editRef = React.useRef<HTMLTextAreaElement>(null);
  const composerRef = React.useRef<HTMLTextAreaElement>(null);
  const keepRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (editing) editRef.current?.focus();
  }, [editing]);

  // Opening the delete question focuses its safe choice (Keep note), as an alertdialog does.
  React.useEffect(() => {
    if (deleting) keepRef.current?.focus();
  }, [deleting]);

  const post = (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return setError(text.emptyError);
    onPost?.(body, { internal });
    setDraft("");
    setInternal(false);
    setError(undefined);
    setAnnouncement(text.posted);
  };

  const startEdit = (note: CommentThreadNote) => {
    setEditing(note.id);
    setEditDraft(note.body);
    setEditError(undefined);
  };
  const stopEdit = () => {
    setEditing(null);
    // Back to the note's Edit Button, which is drawn again once the editor closes.
    const id = editing;
    requestAnimationFrame(() => (document.getElementById(`${auto}-edit-${id}`) as HTMLElement | null)?.focus());
  };
  const save = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const body = editDraft.trim();
    if (!body) return setEditError(text.emptyError);
    onEdit?.(id, body);
    setAnnouncement(text.saved);
    stopEdit();
  };

  return (
    <div ref={ref} {...props} data-rssb="comment-thread" className={cn("flex min-w-0 flex-col gap-32 font-sans", className)}>
      {readOnly ? null : (
        <form noValidate onSubmit={post} data-part="composer" className="flex flex-col gap-12">
          <Textarea
            ref={composerRef}
            label={text.composerLabel}
            hint={text.composerHint}
            error={error}
            required
            rows={3}
            maxRows={8}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(undefined);
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-12">
            {allowInternal ? <Checkbox size="sm" label={text.internalOption} checked={internal} onCheckedChange={setInternal} /> : <span />}
            <Button type="submit">
              {text.post}
            </Button>
          </div>
        </form>
      )}
      {notes.length ? (
        <Timeline size={timelineSize[size] ?? "md"} aria-label={label}>
          {notes.map((note) => {
            const own = Boolean(currentUserId) && note.author.id === currentUserId && !readOnly;
            const isEditing = editing === note.id;
            return (
              <TimelineItem
                key={note.id}
                data-note={note.id}
                avatar={{ name: note.author.name }}
                title={
                  <span className="inline-flex flex-wrap items-center gap-x-8 gap-y-4">
                    <span>{note.author.role ? `${note.author.name}, ${note.author.role}` : note.author.name}</span>
                    {note.internal ? (
                      <Badge data-part="internal" variant="warning">
                        {text.internal}
                      </Badge>
                    ) : null}
                  </span>
                }
                time={note.edited ? `${note.time} · ${text.edited}` : note.time}
                dateTime={note.dateTime}
              >
                {isEditing ? (
                  <form noValidate onSubmit={(e) => save(e, note.id)} data-part="editor" className="mt-4 flex flex-col gap-12">
                    <Textarea
                      ref={editRef}
                      label={text.editLabel}
                      error={editError}
                      required
                      rows={3}
                      maxRows={8}
                      value={editDraft}
                      onChange={(e) => {
                        setEditDraft(e.target.value);
                        if (editError) setEditError(undefined);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") stopEdit();
                      }}
                    />
                    <div className="flex flex-wrap gap-8">
                      <Button type="submit" size="sm">
                        {text.save}
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={stopEdit}>
                        {text.cancel}
                      </Button>
                    </div>
                  </form>
                ) : deleting === note.id ? (
                  <div role="group" aria-labelledby={`${auto}-delete-${note.id}`} data-part="delete-question" className="mt-4 flex flex-col gap-12">
                    <TimelineComment data-part="note" className="whitespace-pre-line">
                      {note.body}
                    </TimelineComment>
                    <p id={`${auto}-delete-${note.id}`} className={cn("m-0 text-caption-medium", colours.question.fg)}>
                      {text.deleteTitle} {text.deleteDescription}
                    </p>
                    <div className="flex flex-wrap gap-8">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive-confirm"
                        onClick={() => {
                          onDelete?.(note.id);
                          setDeleting(null);
                          setAnnouncement(text.deleted);
                          // The note and its buttons are gone: focus the composer.
                          requestAnimationFrame(() => composerRef.current?.focus());
                        }}
                      >
                        {text.deleteConfirm}
                      </Button>
                      <Button
                        ref={keepRef}
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setDeleting(null);
                          requestAnimationFrame(() => (document.getElementById(`${auto}-delete-btn-${note.id}`) as HTMLElement | null)?.focus());
                        }}
                      >
                        {text.keep}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <TimelineComment data-part="note" className="whitespace-pre-line">
                      {note.body}
                    </TimelineComment>
                    {own ? (
                      <span data-part="own-actions" className="flex flex-wrap gap-16">
                        <Button
                          id={`${auto}-edit-${note.id}`}
                          type="button"
                          variant="link"
                          size="sm"
                          aria-label={text.editNamed(note.time)}
                          onClick={() => startEdit(note)}
                        >
                          {text.edit}
                        </Button>
                        <Button
                          id={`${auto}-delete-btn-${note.id}`}
                          type="button"
                          variant="link"
                          size="sm"
                          aria-label={text.deleteNamed(note.time)}
                          onClick={() => setDeleting(note.id)}
                        >
                          {text.delete}
                        </Button>
                      </span>
                    ) : null}
                  </>
                )}
              </TimelineItem>
            );
          })}
        </Timeline>
      ) : (
        <EmptyState size="sm" titleAs="h3" media={<NoMessagesIllustration />} title={text.emptyTitle} description={text.emptyDescription} />
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
});
