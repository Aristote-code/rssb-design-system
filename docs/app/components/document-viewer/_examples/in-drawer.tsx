"use client";

import { Button } from "@/registry/ui/button";
import { DocumentViewer } from "@/registry/ui/document-viewer";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

/* Claims officer: the evidence of an accident claim, beside the case, in a Drawer lg. */
export function EvidenceInDrawer() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="gallery">
          View evidence
        </Button>
      </DrawerTrigger>
      <DrawerContent size="lg">
        <DrawerHeader icon="gallery">
          <DrawerTitle>Evidence, ACC-2026-0311</DrawerTitle>
          <DrawerDescription>3 photos from the site manager</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DocumentViewer
            label="Evidence for accident report ACC-2026-0311"
            pages={[
              { src: "/modal/evidence-scaffold.jpg", alt: "Scaffolding on the third floor, the guard rail missing on one side" },
              { src: "/modal/evidence-ladder.jpg", alt: "The ladder at the foot of the scaffolding, one rung broken" },
              { src: "/modal/evidence-floor.jpg", alt: "The concrete floor where the worker fell, marked with tape" },
            ]}
            downloadHref="#ACC-2026-0311-photos.zip"
            fileName="ACC-2026-0311-photos.zip"
            fill
          />
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
