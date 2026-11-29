// IMISANZU back office: the occupational hazard case review (Figma 11881:20392, drawer 11881:21273),
// half moved to RSSB components but still wrong. Deliberately faulty: a proof fixture for rssb. Do
// not copy. Seen in the inventory: the decision taken inside the document drawer, a red Reject, an
// Approve disabled with no reason, "0 of 2 documents reviewed" not announced, label and value pairs
// built from a div grid, a confirm modal opened on top of the drawer.
// rssb-pattern: review-and-decide
import { ActionFooter } from "@/components/ui/action-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DocumentViewer } from "@/components/ui/document-viewer";
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Modal, ModalContent, ModalTitle } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";

export default function CaseReview() {
  return (
    <div className="flex flex-col gap-24 p-24">
      <PageHeader
        title="Case OH-2026-0118"
        description="Workplace injury, Umucyo Builders Ltd"
        badge={
          <>
            <Badge variant="warning" showDot>Pending</Badge>
            <Badge variant="primary">Survivor</Badge>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-16 rounded-lg border border-default p-24">
        <span className="text-secondary">Incident Date</span>
        <span className="text-primary">03/10/2026</span>
        <span className="text-secondary">Monthly Salary</span>
        <span className="text-primary">RWF 284,000</span>
      </div>
      <ActionFooter start={<p className="text-secondary">0 of 2 documents reviewed</p>}>
        <Button variant="destructive">Reject</Button>
        <Button disabled>Approve</Button>
      </ActionFooter>
      <Drawer open>
        <DrawerContent size="lg">
          <DrawerHeader>
            <DrawerTitle>Medical report</DrawerTitle>
          </DrawerHeader>
          <DocumentViewer label="Medical report" pages={[{ src: "/docs/medical-report-1.png", alt: "Medical report, page 1" }]} />
          <DrawerFooter>
            <Button variant="outline">Request changes</Button>
            <Button className="bg-[#16A34A] font-bold">Approve</Button>
          </DrawerFooter>
          <Modal open>
            <ModalContent>
              <ModalTitle>Approve this case?</ModalTitle>
            </ModalContent>
          </Modal>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
