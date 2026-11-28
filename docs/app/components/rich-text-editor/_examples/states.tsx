"use client";
import { RichTextEditor } from "@/registry/ui/rich-text-editor";

/* Over the limit (soft: nothing is cut), an error on submit, and disabled. */
export function States() {
  return (
    <div className="flex flex-col gap-32">
      <RichTextEditor label="Summary for the member" defaultValue="<p>Your claim was approved and the first payment of RWF 84,000 will reach your account within five working days.</p>" characterLimit={80} required />
      <RichTextEditor label="Officer's comment" error="Write a comment before you return the claim" rows={3} required />
      <RichTextEditor label="Supervisor's note" hint="Only the supervisor can edit this note." defaultValue="<p>Checked on <em>14 November 2026</em>.</p>" rows={2} disabled />
    </div>
  );
}
