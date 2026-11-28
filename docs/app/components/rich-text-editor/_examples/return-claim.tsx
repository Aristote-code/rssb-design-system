"use client";
import * as React from "react";
import { Button } from "@/registry/ui/button";
import { RichTextEditor } from "@/registry/ui/rich-text-editor";

/* Claims officer: return a claim to the member with what is missing. Checked on submit. */
export function ReturnClaim() {
  const [html, setHtml] = React.useState("");
  const [tried, setTried] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  return (
    <form
      noValidate
      className="flex flex-col gap-24"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (html) setSent(true);
      }}
    >
      <RichTextEditor label="What the member needs to send" hint="The member sees this message with the claim." onValueChange={setHtml} error={tried && !html ? "Say what the member needs to send" : undefined} characterLimit={1000} name="message" required />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Return claim</Button>
        <p role="status" className="m-0 text-caption-regular text-muted">
          {sent ? "Claim returned to the member" : ""}
        </p>
      </div>
    </form>
  );
}
