import { DocumentItem } from "@/registry/ui/document-item";

export function MaternityLeaveDocuments() {
  return (
    <ul role="list" className="m-0 grid list-none gap-8 p-0">
      <li>
        <DocumentItem name="birth-notification.pdf" fileSize="PDF, 180 KB" date="20 Oct 2026" status="reviewed" />
      </li>
      <li>
        <DocumentItem name="employer-leave-letter.pdf" fileSize="PDF, 95 KB" date="21 Oct 2026" status="to-review" />
      </li>
    </ul>
  );
}
