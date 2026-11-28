"use client";
import { RichTextEditor } from "@/registry/ui/rich-text-editor";

/* Empty, with a placeholder under the label (never instead of it). */
export function Empty() {
  return <RichTextEditor label="Note on the member's file" placeholder="Write a note for other officers" rows={4} />;
}
