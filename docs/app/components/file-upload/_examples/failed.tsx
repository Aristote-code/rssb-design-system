"use client";

import * as React from "react";
import { FileUploadItem } from "@/registry/ui/file-upload";

export function FailedRow() {
  return (
    <ul className="m-0 list-none p-0">
      <FileUploadItem name="payslips-october-2026.xlsx" size={4404019} status="error" progress={62} error="The upload stopped. Check your connection and try again" onRetry={() => {}} onRemove={() => {}} />
    </ul>
  );
}
