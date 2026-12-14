"use client";

import * as React from "react";
import { FileUpload, FileUploadItem, type FileRejection } from "@/registry/ui/file-upload";

/** Test fixture body for tests/file-upload.test.mjs: the zone at rest, with files, one file in place of the zone, refused, disabled, the three row states and a French one. */
export function FileUploadCases() {
  const [added, setAdded] = React.useState<File[]>([]);
  const [rejected, setRejected] = React.useState<FileRejection[]>([]);
  const [removed, setRemoved] = React.useState(0);
  const [single, setSingle] = React.useState<File | null>(null);
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">File upload fixtures</h1>
      <div className="grid max-w-measure-narrow gap-24">
        <div data-case="main">
          <FileUpload label="Medical report" hint="PDF or PNG, up to 1 KB" required accept=".pdf,.png" maxSize={1024} multiple onFilesChange={setAdded} onReject={setRejected}>
            {added.map((f) => (
              <FileUploadItem key={f.name} name={f.name} size={f.size} status="complete" onRemove={() => setRemoved((n) => n + 1)} />
            ))}
          </FileUpload>
          <p data-testid="result" className="m-0 text-caption-regular">
            {added.map((f) => f.name).join(",")}|{rejected.map((r) => `${r.file.name}:${r.reason}`).join(",")}|{removed}
          </p>
        </div>
        <div data-case="single">
          <FileUpload label="Payroll file" hint="CSV, up to 1 KB" required accept=".csv" maxSize={1024} onFilesChange={([f]) => setSingle(f ?? null)}>
            {single ? <FileUploadItem name={single.name} size={single.size} status="complete" onRemove={() => setSingle(null)} /> : null}
          </FileUpload>
        </div>
        <div data-case="error">
          <FileUpload label="Birth certificate" hint="PDF, up to 5 MB" error="Add the birth certificate" />
        </div>
        <div data-case="disabled">
          <FileUpload label="Death certificate" hint="PDF, up to 5 MB" disabled />
        </div>
        <ul data-case="rows" className="m-0 flex list-none flex-col gap-12 p-0">
          <FileUploadItem data-testid="uploading" name="national-id-front.jpg" size={2000000} progress={45} timeLeft="About 10 seconds left" onCancel={() => {}} />
          <FileUploadItem data-testid="complete" name="birth-certificate.pdf" size={348160} status="complete" onRemove={() => {}} />
          <FileUploadItem data-testid="failed" name="payslips-october-2026-a-very-long-file-name-that-wraps.xlsx" size={4404019} status="error" progress={62} error="The upload stopped. Check your connection and try again" onRetry={() => {}} onRemove={() => {}} />
        </ul>
        <div data-case="fr">
          <FileUpload label="Acte de naissance de l'enfant à charge inscrit auprès de la Caisse" hint="PDF ou JPG, 5 Mo maximum" text={{ choose: () => "Choisir un fichier", title: () => "Choisissez un fichier ou glissez-le ici" }} />
        </div>
      </div>
    </main>
  );
}
