"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";

export function DisabledUpload() {
  return <FileUpload label="Death certificate" hint="PDF or JPG, up to 5 MB" disabled />;
}
