"use client";

/**
 * A removable Tag for the Figma page: the page is drawn on the server, which cannot hand a function
 * to the Tag, so this gives it an onRemove of its own (and builds text.remove from removeWord, the
 * translated "Remove"). Pressing × does nothing here; the drawing is what matters.
 */
import { Tag, type TagProps } from "@/registry/ui/tag";

export function RemovableTag({ removeWord, ...props }: Omit<TagProps, "onRemove" | "selected" | "defaultSelected" | "onSelectedChange" | "text"> & { removeWord?: string }) {
  return <Tag {...props} text={removeWord ? { remove: (label) => `${removeWord} ${label}` } : undefined} onRemove={() => undefined} />;
}
