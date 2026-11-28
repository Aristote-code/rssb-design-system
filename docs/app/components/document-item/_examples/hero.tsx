import { DocumentItem } from "@/registry/ui/document-item";

export function MedicalReport() {
  return (
    <DocumentItem name="medical-report.pdf" fileSize="PDF, 1.2 MB" date="3 Nov 2026" status="to-review" downloadHref="/files/medical-report.pdf" />
  );
}
