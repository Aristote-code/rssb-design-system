"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";

export function TooLarge() {
  return <FileUpload label="Photo of the injury" hint="JPG or PNG, up to 5 MB" accept=".jpg,.jpeg,.png" maxSize={5 * 1024 * 1024} error="injury-photo.png is larger than 5 MB. Choose a smaller file" />;
}
