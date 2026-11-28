"use client";
import * as React from "react";
import { RichTextEditor } from "@/registry/ui/rich-text-editor";

/* onValueChange gives clean HTML: only p, ul, ol, li, strong, em, a and br. */
export function Output() {
  const [html, setHtml] = React.useState("");
  return (
    <div className="flex flex-col gap-16">
      <RichTextEditor label="Reason for the decision" defaultValue="<p>Approved. See <a href='https://rssb.rw/benefits'>the benefit rules</a>.</p>" onValueChange={setHtml} rows={3} required />
      <div className="flex flex-col gap-4">
        <span className="text-caption-medium text-secondary">HTML sent to the server</span>
        <code className="break-all rounded-md bg-subtle p-12 font-mono text-caption-regular text-primary">{html || "(empty)"}</code>
      </div>
    </div>
  );
}
