"use client";
import { RichTextEditor } from "@/registry/ui/rich-text-editor";

/* A claims officer comments on a claim: bold, italic, lists and links, with a soft limit. */
export function OfficerComment() {
  return (
    <RichTextEditor
      label="Officer's comment"
      hint="What you checked and what the member needs to do next."
      defaultValue="<p>Medical report from <strong>Kibagabaga Hospital</strong> received. Still needed:</p><ul><li>Employer's accident report</li><li>Copy of the national ID</li></ul>"
      characterLimit={1000}
      required
    />
  );
}
