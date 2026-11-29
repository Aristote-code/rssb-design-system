"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const PHOTOS = [
  { src: "/modal/evidence-scaffold.jpg", alt: "Scaffolding on the front of a building site, with one board missing on the third level", caption: "Scaffolding where the fall happened, taken 14 Nov 2026" },
  { src: "/modal/evidence-ladder.jpg", alt: "A wooden ladder against a wall with its fourth rung broken in two", caption: "The ladder used, with the broken rung circled" },
  { src: "/modal/evidence-floor.jpg", alt: "A corridor floor with a puddle of water and a yellow warning sign", caption: "Corridor floor at the site entrance" },
];

export function EvidencePhotos() {
  const [index, setIndex] = React.useState(0);
  const photo = PHOTOS[index];
  const go = (to: number) => setIndex((to + PHOTOS.length) % PHOTOS.length);

  return (
    <Modal onOpenChange={() => setIndex(0)}>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="gallery">
          View evidence photos
        </Button>
      </ModalTrigger>
      <ModalContent size="lg">
        <ModalHeader>
          <ModalTitle>Evidence photos</ModalTitle>
          <ModalDescription>Occupational hazard claim OH-2026-0187, sent by Kigali Heights Ltd.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          {/* APG carousel: a named region, each photo a slide named "2 of 3"; the arrow keys move between them. */}
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Evidence photos"
            tabIndex={-1}
            className="flex flex-col gap-12 focus-visible:focus-ring"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(index + 1);
              if (e.key === "ArrowLeft") go(index - 1);
            }}
          >
            <figure role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${PHOTOS.length}`} className="m-0 flex flex-col gap-8">
              <div className="aspect-video overflow-hidden rounded-lg bg-muted">
                <img src={photo.src} alt={photo.alt} className="size-full object-cover" />
              </div>
              <figcaption className="text-caption-regular text-secondary">{photo.caption}</figcaption>
            </figure>
            <div className="flex items-center justify-center gap-12">
              <Button variant="outline" size="sm" iconOnly aria-label="Previous photo" onClick={() => go(index - 1)}>
                <Icon name="chevron-left" />
              </Button>
              <span aria-live="polite" className="text-caption-medium text-secondary tabular-nums">
                {index + 1} of {PHOTOS.length}
              </span>
              <Button variant="outline" size="sm" iconOnly aria-label="Next photo" onClick={() => go(index + 1)}>
                <Icon name="chevron-right" />
              </Button>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" leadingIcon="document-download">
            Download photos
          </Button>
          <ModalClose>
            <Button>Done</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
