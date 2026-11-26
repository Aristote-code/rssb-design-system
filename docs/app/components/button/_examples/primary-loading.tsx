"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";

export default function PrimaryLoading() {
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState("");

  function save() {
    setSaving(true);
    setMessage("Saving…");
    // Call your API here. This one waits two seconds.
    window.setTimeout(() => {
      setSaving(false);
      setMessage("Changes saved.");
    }, 2000);
  }

  return (
    <div className="flex flex-col items-center gap-12">
      <Button loading={saving} leadingIcon="tick-circle" onClick={save}>
        Save changes
      </Button>
      <p role="status" className="text-caption-regular text-secondary">
        {message}
      </p>
    </div>
  );
}
