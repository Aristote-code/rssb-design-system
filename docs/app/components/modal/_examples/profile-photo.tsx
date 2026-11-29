"use client";

import * as React from "react";
import { Avatar } from "@/registry/ui/avatar";
import { Button } from "@/registry/ui/button";
import { FileUpload } from "@/registry/ui/file-upload";
import { Icon } from "@/registry/ui/icon";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const CURRENT = "/modal/member-photo.jpg";
const ZOOM = { min: 1, max: 3, step: 0.25 };

/* RSSB-GAP: component · Image cropper (with a zoom Slider) · profile-photo.tsx · a minimal crop area
   built here from preset classes, Buttons and the Icon · RSSB has no cropper or Slider yet. The crop
   area is a focusable group: drag the photo, or use the arrow keys; zoom with the two Buttons, or
   + and -. */
function CropArea({
  src,
  zoom,
  offset,
  onOffset,
  onZoom,
  boxRef,
}: {
  src: string;
  zoom: number;
  offset: { x: number; y: number };
  onOffset: (o: { x: number; y: number }) => void;
  onZoom: (z: number) => void;
  boxRef: React.RefObject<HTMLDivElement | null>;
}) {
  const drag = React.useRef<{ x: number; y: number; start: { x: number; y: number } } | null>(null);
  // The photo may move until its edge meets the circle: (zoom - 1) x 50% each way.
  const clamp = (o: { x: number; y: number }, z = zoom) => {
    const max = (z - 1) * 50;
    return { x: Math.max(-max, Math.min(max, o.x)), y: Math.max(-max, Math.min(max, o.y)) };
  };
  const style = { transform: `translate(${offset.x}%, ${offset.y}%) scale(${zoom})` };
  return (
    <div
      ref={boxRef}
      role="group"
      tabIndex={0}
      aria-label="Photo position. Drag the photo or use the arrow keys to move it; plus and minus zoom"
      aria-roledescription="crop area"
      className="relative mx-auto aspect-square w-2/3 touch-none select-none overflow-hidden rounded-lg bg-muted outline-none focus-visible:focus-ring"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, start: offset };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        const w = boxRef.current?.clientWidth ?? 1;
        if (d) onOffset(clamp({ x: d.start.x + ((e.clientX - d.x) / w) * 100, y: d.start.y + ((e.clientY - d.y) / w) * 100 }));
      }}
      onPointerUp={() => (drag.current = null)}
      onKeyDown={(e) => {
        const step = 4;
        const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        if (moves[e.key]) {
          e.preventDefault();
          onOffset(clamp({ x: offset.x + moves[e.key][0], y: offset.y + moves[e.key][1] }));
        } else if (e.key === "+" || e.key === "=" || e.key === "-") {
          e.preventDefault();
          onZoom(e.key === "-" ? zoom - ZOOM.step : zoom + ZOOM.step);
        }
      }}
    >
      {/* The whole photo, faded; then the same photo inside the circle that becomes the avatar. */}
      <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover opacity-40" style={style} />
      <div className="absolute inset-0 overflow-hidden rounded-full">
        <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={style} />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full border border-primary" />
    </div>
  );
}

export function ProfilePhoto() {
  const [open, setOpen] = React.useState(false);
  const [src, setSrc] = React.useState(CURRENT);
  const [choosing, setChoosing] = React.useState(false);
  const [zoom, setZoomRaw] = React.useState(1.5);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const [saved, setSaved] = React.useState<string | null>(null);
  const box = React.useRef<HTMLDivElement>(null);

  const setZoom = (z: number) => {
    const next = Math.max(ZOOM.min, Math.min(ZOOM.max, z));
    const max = (next - 1) * 50;
    setZoomRaw(next);
    setOffset((o) => ({ x: Math.max(-max, Math.min(max, o.x)), y: Math.max(-max, Math.min(max, o.y)) }));
  };

  const reset = (next: boolean) => {
    setOpen(next);
    setChoosing(false);
    setSrc(CURRENT);
    setZoomRaw(1.5);
    setOffset({ x: 0, y: 0 });
  };

  // Draws the circle's square onto a 256 canvas: the photo the product uploads.
  const save = () => {
    const img = new Image();
    img.onload = () => {
      const S = box.current?.clientWidth ?? 1;
      const cover = S / Math.min(img.naturalWidth, img.naturalHeight);
      const size = S / (zoom * cover);
      const cx = img.naturalWidth / 2 - ((offset.x / 100) * S) / (zoom * cover);
      const cy = img.naturalHeight / 2 - ((offset.y / 100) * S) / (zoom * cover);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      canvas.getContext("2d")?.drawImage(img, cx - size / 2, cy - size / 2, size, size, 0, 0, 256, 256);
      setSaved(canvas.toDataURL("image/jpeg", 0.9));
      reset(false);
    };
    img.src = src;
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <Avatar size="xl" name="Uwase Mutoni" src={saved ?? CURRENT} />
      <Modal open={open} onOpenChange={reset}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="camera">
            Change photo
          </Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader icon="camera">
            <ModalTitle>Change profile photo</ModalTitle>
            <ModalDescription>Officers see this photo when they check your identity at a health facility.</ModalDescription>
          </ModalHeader>
          <ModalBody>
            {choosing ? (
              <FileUpload
                label="Photo"
                hideNecessity
                hint="JPG or PNG, up to 5 MB"
                accept=".jpg,.jpeg,.png"
                maxSize={5 * 1024 * 1024}
                onFilesChange={(files) => {
                  if (!files[0]) return;
                  setSrc(URL.createObjectURL(files[0]));
                  setZoomRaw(1);
                  setOffset({ x: 0, y: 0 });
                  setChoosing(false);
                }}
              />
            ) : (
              <div className="flex flex-col gap-12">
                <CropArea src={src} zoom={zoom} offset={offset} onOffset={setOffset} onZoom={setZoom} boxRef={box} />
                <div className="flex items-center justify-between gap-12">
                  <div className="flex items-center gap-8">
                    <Button variant="outline" size="sm" iconOnly aria-label="Zoom out" disabled={zoom <= ZOOM.min} onClick={() => setZoom(zoom - ZOOM.step)}>
                      {/* No zoom icons in the RSSB set: minus and add. */}
                      <Icon name="minus" />
                    </Button>
                    <span aria-live="polite" className="min-w-0 text-caption-medium text-secondary tabular-nums">
                      {Math.round(zoom * 100)}%
                    </span>
                    <Button variant="outline" size="sm" iconOnly aria-label="Zoom in" disabled={zoom >= ZOOM.max} onClick={() => setZoom(zoom + ZOOM.step)}>
                      <Icon name="add" />
                    </Button>
                  </div>
                  <Button variant="link" size="sm" onClick={() => setChoosing(true)}>
                    Choose another photo
                  </Button>
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <ModalClose>
              <Button variant="outline">Cancel</Button>
            </ModalClose>
            {/* while a new file is being chosen there is nothing to save yet: the action comes back with the photo */}
            {choosing ? null : <Button onClick={save}>Save photo</Button>}
          </ModalFooter>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {saved ? "Profile photo saved." : ""}
      </p>
    </div>
  );
}
