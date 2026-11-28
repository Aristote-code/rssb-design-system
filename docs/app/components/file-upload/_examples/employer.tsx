"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";

export function EmployerDeclaration() {
  return <FileUpload label="Monthly declaration file" hint="CSV or XLSX from the RSSB template, up to 10 MB" required accept=".csv,.xlsx" maxSize={10 * 1024 * 1024} />;
}
