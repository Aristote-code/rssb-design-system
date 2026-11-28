"use client";

import * as React from "react";
import { FileUploadItem } from "@/registry/ui/file-upload";

export function CompleteRow() {
  return (
    <ul className="m-0 list-none p-0">
      <FileUploadItem name="birth-certificate-uwase.pdf" size={348160} status="complete" onRemove={() => {}} />
    </ul>
  );
}
