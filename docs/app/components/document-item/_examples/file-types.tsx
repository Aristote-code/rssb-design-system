import { DocumentItem } from "@/registry/ui/document-item";

export function FileTypes() {
  return (
    <ul role="list" className="m-0 grid list-none gap-8 p-0">
      <li>
        <DocumentItem name="medical-report.pdf" fileSize="PDF, 1.2 MB" />
      </li>
      <li>
        <DocumentItem name="accident-site.jpg" fileSize="JPG, 3.1 MB" />
      </li>
      <li>
        <DocumentItem name="payroll-november.xlsx" fileSize="XLSX, 220 KB" />
      </li>
    </ul>
  );
}
