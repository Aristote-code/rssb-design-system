"use client";

import * as React from "react";
import { DocumentItem } from "@/registry/ui/document-item";

/* Fixture: documents to upload, one being sent and a rejected one with Upload again; each records the file it was given in data-uploaded. */
export function UploadHarness() {
  const [got, setGot] = React.useState<Record<string, string>>({});
  const take = (key: string) => (files: File[]) => setGot((g) => ({ ...g, [key]: files.map((f) => f.name).join(",") }));
  return (
    <>
      <div data-case="to-upload" data-uploaded={got["to-upload"] ?? ""}>
        <DocumentItem status="to-upload" name="Work cease letter" hint="PDF or photo, up to 1 KB" required accept=".pdf,image/*" maxSize={1024} onUpload={take("to-upload")} />
      </div>
      <div data-case="to-upload-optional">
        <DocumentItem status="to-upload" name="Letter from your bank" hint="PDF or photo, up to 5 MB" accept=".pdf,image/*" maxSize={5 * 1024 * 1024} onUpload={take("optional")} />
      </div>
      <div data-case="uploading">
        <DocumentItem status="to-upload" name="Work cease letter" hint="PDF or photo, up to 5 MB" required progress={40} onUpload={take("uploading")} />
      </div>
      <div data-case="rejected-upload" data-uploaded={got["rejected-upload"] ?? ""}>
        <DocumentItem
          name="last-payslip.jpg"
          fileSize="JPG, 2.1 MB"
          status="rejected"
          note="The amounts cannot be read. Upload a clearer photo"
          accept=".pdf,image/*"
          maxSize={5 * 1024 * 1024}
          onUpload={take("rejected-upload")}
          onView={() => {}}
        />
      </div>
    </>
  );
}
