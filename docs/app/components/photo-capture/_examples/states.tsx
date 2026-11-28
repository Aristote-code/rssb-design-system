"use client";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* Error on submit, and disabled while the claim is under review. */
export function States() {
  return (
    <div className="flex flex-col gap-32">
      <PhotoCapture label="Photo of your national ID card" hint="JPG, PNG or HEIC, up to 10 MB." error="Add a photo of your ID card" required />
      <PhotoCapture label="Photo of the accident scene" hint="You can add photos again if the officer asks for them." disabled />
    </div>
  );
}
