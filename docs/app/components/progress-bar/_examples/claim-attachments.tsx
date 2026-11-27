import { ProgressBar } from "@/registry/ui/progress-bar";

export function ClaimAttachments() {
  return (
    <section aria-labelledby="attachments-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h4 id="attachments-title" className="text-content-bold text-primary">
        Attachments
      </h4>
      <ul className="grid gap-16">
        <li>
          <ProgressBar size="sm" status="success" label="hospital invoice.pdf" value={100} hint="Uploaded" />
        </li>
        <li>
          <ProgressBar size="sm" label="Uploading medical report.pdf" value={64} hint="About 15 seconds left" />
        </li>
        <li>
          <ProgressBar size="sm" status="error" label="prescription photo.heic" value={0} valueText="0%" hint="This file type is not accepted. Upload a PDF, JPG or PNG" />
        </li>
      </ul>
    </section>
  );
}
