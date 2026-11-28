"use client";

import { Button } from "@/registry/ui/button";
import { DocumentItem } from "@/registry/ui/document-item";

export function SendANewCopy() {
  return (
    <div className="grid gap-12">
      <DocumentItem
        name="medical-certificate.jpg"
        fileSize="JPG, 1.4 MB"
        date="2 Nov 2026"
        status="rejected"
        note="The doctor's stamp cannot be read. Upload a clearer photo"
        onView={() => {}}
      />
      <Button variant="outline" leadingIcon="document-upload" className="justify-self-start">
        Upload a new copy
      </Button>
    </div>
  );
}
