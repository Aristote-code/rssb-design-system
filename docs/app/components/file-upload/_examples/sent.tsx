import { DocumentItem } from "@/registry/ui/document-item";

export function SentDocuments() {
  return (
    <div className="flex flex-col gap-12">
      <DocumentItem name="medical-report-kigali-hospital.pdf" fileSize="PDF, 850 KB" date="12 Nov 2026" status="to-review" />
      <DocumentItem name="national-id-front.jpg" fileSize="JPG, 1.8 MB" date="12 Nov 2026" status="reviewed" />
    </div>
  );
}
