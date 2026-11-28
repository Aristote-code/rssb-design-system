"use client";
import * as React from "react";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* After a photo is added: the preview in the frame's shape, its name and size, Retake and Remove. */
export function Taken() {
  const [photo, setPhoto] = React.useState<File | null>(null);
  React.useEffect(() => {
    fetch("/modal/evidence-floor.jpg")
      .then((r) => r.blob())
      .then((b) => setPhoto(new File([b], "discharge-summary.jpg", { type: "image/jpeg" })));
  }, []);
  return <PhotoCapture label="Photo of the discharge summary" frame="document" hint="The whole page, flat and in good light." value={photo} onPhotoChange={setPhoto} required />;
}
