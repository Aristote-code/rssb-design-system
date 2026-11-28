"use client";

import * as React from "react";
import { FileUploadItem } from "@/registry/ui/file-upload";

export function UploadingRow() {
  return (
    <ul className="m-0 list-none p-0">
      <FileUploadItem name="national-id-front.jpg" size={1887436} progress={45} timeLeft="About 10 seconds left" onCancel={() => {}} />
    </ul>
  );
}
