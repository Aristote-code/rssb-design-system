import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PrintDocument } from "@/registry/ui/print-document";

/* The least a document needs: a title, its reference and the body. */
export function Minimal() {
  return (
    <PrintDocument title="Membership certificate" reference="Certificate CRT-2026-00981" issued="Issued 28 November 2026">
      <p className="m-0 text-content-regular text-primary">This certifies that the member below is registered with RSSB for pension and medical insurance.</p>
      <h2 className="m-0 text-content-bold text-primary">Member</h2>
      <DescriptionList aria-label="Member">
        <DescriptionItem label="Member">Uwase Diane</DescriptionItem>
        <DescriptionItem label="RSSB number">10467015E</DescriptionItem>
        <DescriptionItem label="Registered since" date="2014-02-03" />
      </DescriptionList>
    </PrintDocument>
  );
}
