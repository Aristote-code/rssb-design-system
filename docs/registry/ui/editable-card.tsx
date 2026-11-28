"use client";

/**
 * RSSB EditableCard (inline edit).
 *
 * A section of a profile or record that the person reads, and changes in place: "Contact details",
 * "Bank account", "Next of kin". At rest it shows the saved values (a DescriptionList) with an
 * "Edit" Button in the header; Edit turns the body into the fields, with Cancel and Save changes
 * under them. Save runs onSave with the form data: while it runs Save shows its spinner and Cancel
 * waits; when it resolves the card shows the values again, focus goes back to Edit and a status
 * line says the change is saved. One section changes at a time; a long change of many sections is
 * a form page, not a row of editable cards.
 *
 * Built on the RSSB Card (as="section", named by its title) and Button. The fields are a real
 * <form noValidate>: Enter in a field saves and onSave gets a FormData. Check the values in onSave
 * and return false to stay in edit mode with the errors under their fields (the RSSB forms rule:
 * validate on submit, never with the browser's bubbles); throw (or reject) when the save fails, and
 * the card stays in edit mode with the failure message above the buttons.
 *
 *   header   CardTitle (h2 by default) and CardDescription; the Edit Button (tertiary sm, as the
 *            Card's header action) at the end while reading. It is named "Edit" and described by
 *            the title
 *   view     what is saved, usually a DescriptionList (layout="inline" or "stacked")
 *   fields   the children, shown in a <form> while editing; focus moves to the first field
 *   footer   Cancel (secondary) then Save changes (primary), md, at the end of the card, space-24
 *            under the fields; they wrap under each other on a narrow screen
 *   status   a role="status" line under the values after a save ("Changes saved")
 *
 * Measured from Untitled UI's card headers and settings pages (docs/_review/d4/measurements.md):
 * title 16 semibold over a 14 description, the header actions at the end, Cancel then Save; the
 * card itself is the RSSB Card (radius-lg, a border-default edge, padding 24, 16 on a phone).
 *
 * Needs: card.tsx, button.tsx, field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every
 * class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Card, CardDescription, CardHeader, CardTitle, type CardTitleElement } from "./card";
import { FieldError } from "./field";
import { Icon } from "./icon";

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs. The card's own colours
 * are the Card's outline variant. bg = the fill the part sits on.
 *   card     the Card surface and edge (Card variant outline)
 *   status   the "Changes saved" line under the values: the status-success icon and the text
 *   failure  the save failure message above the buttons (the FieldError look: text-error)
 */
const colours = {
  card: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  status: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  statusIcon: {
    bg: "bg-surface",
    fg: "text-success",
  },
  failure: {
    bg: "bg-surface",
    fg: "text-error",
  },
};

const classes = {
  status: "text-secondary",
  statusIcon: "text-success",
};

/** The words the card prints, from the translation files. */
export type EditableCardText = {
  /** The header Button while reading. Default "Edit". */
  edit: string;
  /** The safe footer Button while editing. Default "Cancel". */
  cancel: string;
  /** The main footer Button while editing. Default "Save changes". */
  save: string;
  /** The status line after a save. Default "Changes saved". */
  saved: string;
  /** The message when onSave throws or rejects. Default "We could not save your changes. Try again." */
  failed: string;
};

export const defaultEditableCardText: EditableCardText = {
  edit: "Edit",
  cancel: "Cancel",
  save: "Save changes",
  saved: "Changes saved",
  failed: "We could not save your changes. Try again.",
};

export type EditableCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children" | "onSubmit"> & {
  /** What the section holds, a noun phrase in sentence case: "Contact details", "Bank account". */
  title: React.ReactNode;
  /** One optional line under the title that says where the details are used: "We send reminders and letters here". */
  description?: React.ReactNode;
  /** The title's heading element, by the page outline: h2 (default) under the page h1, h3 under a section h2. */
  titleAs?: CardTitleElement;
  /** What is saved, shown while reading: usually a DescriptionList. */
  view: React.ReactNode;
  /** The fields shown while editing (Field, Input, Select, RadioGroup ...), with the saved values as their defaults. They mount when Edit is pressed, so Cancel drops what was typed. */
  children: React.ReactNode;
  /** Controlled edit mode. Pair with onEditingChange. */
  editing?: boolean;
  /** Uncontrolled initial edit mode. Default false. */
  defaultEditing?: boolean;
  /** Called with true when Edit is pressed and with false on Cancel or a finished save. */
  onEditingChange?: (editing: boolean) => void;
  /** Saves the change. Gets the form's data. Return false (or a promise of false) to stay in edit mode, for example to show field errors; throw or reject when the save fails, and the card shows the failure message. While a promise runs, Save shows its spinner and Cancel waits. */
  onSave?: (data: FormData, event: React.FormEvent<HTMLFormElement>) => void | boolean | Promise<void | boolean>;
  /** Called on Cancel, before the card returns to reading. */
  onCancel?: () => void;
  /** No Edit Button: the details cannot be changed here now. Say why in the description. */
  readOnly?: boolean;
  /** The words the card prints (edit, cancel, save, saved, failed), from the translation files. */
  text?: Partial<EditableCardText>;
};

/**
 * A card that shows saved details and changes them in place: Edit turns the values into fields,
 * Cancel and Save changes turn them back.
 */
export const EditableCard = React.forwardRef<HTMLDivElement, EditableCardProps>(function EditableCard(
  {
    title,
    description,
    titleAs = "h2",
    view,
    children,
    editing: editingProp,
    defaultEditing = false,
    onEditingChange,
    onSave,
    onCancel,
    readOnly = false,
    text: textProp,
    id: idProp,
    className,
    ...props
  },
  ref,
) {
  const text = React.useMemo(() => ({ ...defaultEditableCardText, ...textProp }), [textProp]);
  const auto = React.useId().replace(/:/g, "");
  const id = idProp ?? `editable-card-${auto}`;
  const titleId = `${id}-title`;
  const failureId = `${id}-failure`;

  const [uncontrolled, setUncontrolled] = React.useState(defaultEditing);
  const controlled = editingProp !== undefined;
  const editing = (controlled ? editingProp : uncontrolled) && !readOnly;
  const [saving, setSaving] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const editButton = React.useRef<HTMLButtonElement>(null);
  const form = React.useRef<HTMLFormElement>(null);
  // Where focus goes after the mode changes: the first field on Edit, the Edit Button after Cancel or Save.
  const focusNext = React.useRef<"fields" | "edit" | null>(null);

  const setEditing = React.useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolled(next);
      onEditingChange?.(next);
    },
    [controlled, onEditingChange],
  );

  React.useEffect(() => {
    if (focusNext.current === "fields" && editing) {
      const first = form.current?.querySelector<HTMLElement>(
        "input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button[role=switch]:not([disabled]), [tabindex]:not([tabindex='-1'])",
      );
      first?.focus();
      focusNext.current = null;
    } else if (focusNext.current === "edit" && !editing) {
      editButton.current?.focus();
      focusNext.current = null;
    }
  }, [editing]);

  const startEditing = () => {
    setSaved(false);
    setFailed(false);
    focusNext.current = "fields";
    setEditing(true);
  };
  const finish = () => {
    focusNext.current = "edit";
    setEditing(false);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setFailed(false);
    const data = new FormData(event.currentTarget);
    try {
      const result = onSave?.(data, event);
      const isPromise = result !== undefined && typeof result === "object" && typeof (result as Promise<unknown>).then === "function";
      if (isPromise) setSaving(true);
      const outcome = await result;
      setSaving(false);
      if (outcome === false) return;
      setSaved(true);
      finish();
    } catch {
      setSaving(false);
      setFailed(true);
    }
  };

  return (
    // A wrapper carries the component's own data attributes (the Card sets data-rssb="card" on itself), as StatCard does.
    <div ref={ref} {...props} data-rssb="editable-card" data-state={editing ? "editing" : "reading"} className={cn("grid min-w-0", className)}>
      <Card as="section" id={id} aria-labelledby={titleId}>
        <CardHeader
          action={
            !editing && !readOnly ? (
              <Button ref={editButton} type="button" variant="tertiary" size="sm" aria-describedby={titleId} onClick={startEditing} data-part="edit">
                {text.edit}
              </Button>
            ) : undefined
          }
        >
          <CardTitle as={titleAs} id={titleId}>
            {title}
          </CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeader>

        {/* The body, space-16 under the header (the card's space-8 gap plus space-8). */}
        <div data-part="body" className="mt-8 flex min-w-0 flex-col gap-16">
          {editing ? (
            <form ref={form} noValidate onSubmit={submit} aria-labelledby={titleId} data-part="form" className="m-0 flex min-w-0 flex-col gap-24">
              <div data-part="fields" className="flex min-w-0 flex-col gap-16">
                {children}
              </div>
              <div className="flex min-w-0 flex-col gap-16">
                {failed ? (
                  <FieldError id={failureId} role="alert" data-part="failure">
                    {text.failed}
                  </FieldError>
                ) : null}
                <div data-part="footer" className="flex flex-wrap items-center justify-end gap-8">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={saving}
                    onClick={() => {
                      onCancel?.();
                      setFailed(false);
                      finish();
                    }}
                    data-part="cancel"
                  >
                    {text.cancel}
                  </Button>
                  <Button type="submit" loading={saving} aria-describedby={failed ? failureId : undefined} data-part="save">
                    {text.save}
                  </Button>
                </div>
              </div>
            </form>
          ) : (
            <div data-part="view" className="min-w-0">
              {view}
            </div>
          )}
          {/* Always in the page, so the line is announced when it fills; hidden while empty. */}
          <p role="status" data-part="status" className={cn("m-0 flex gap-4 text-caption-regular empty:hidden", classes.status)}>
            {saved && !editing ? (
              <>
                {/* 16 icon on a 20 line: space-2 down so it sits on the first line. */}
                <Icon name="status-success" size={16} className={cn("mt-2", classes.statusIcon)} />
                <span className="min-w-0 break-words">{text.saved}</span>
              </>
            ) : null}
          </p>
        </div>
      </Card>
    </div>
  );
});
