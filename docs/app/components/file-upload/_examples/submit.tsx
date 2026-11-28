"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { FileUpload } from "@/registry/ui/file-upload";
import { useUploads } from "./use-uploads";

export function RequiredOnSubmit() {
  const { uploads, add, rows } = useUploads();
  const [error, setError] = React.useState<string>();
  const [sent, setSent] = React.useState("");
  return (
    <form
      noValidate
      className="flex flex-col items-start gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        if (!uploads.some((u) => u.status === "complete")) {
          setError("Add the medical certificate");
          (event.currentTarget.querySelector("[data-part=zone] button") as HTMLButtonElement | null)?.focus();
          return;
        }
        setError(undefined);
        setSent("Sick leave claim sent");
      }}
    >
      <FileUpload label="Medical certificate" hint="PDF or JPG, up to 5 MB" required accept=".pdf,.jpg,.jpeg" maxSize={5 * 1024 * 1024} error={error} onFilesChange={(f) => { add(f); setError(undefined); }} className="w-full">
        {rows}
      </FileUpload>
      <Button type="submit">Send claim</Button>
      <p role="status" className="m-0 text-caption-regular text-secondary">{sent}</p>
    </form>
  );
}
