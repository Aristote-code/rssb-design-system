"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";

export function BasicUpload() {
  return <FileUpload label="Proof of bank account" hint="PDF or JPG, up to 2 MB" accept=".pdf,.jpg,.jpeg" maxSize={2 * 1024 * 1024} />;
}
