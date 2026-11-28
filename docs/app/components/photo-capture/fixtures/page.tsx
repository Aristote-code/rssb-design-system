"use client";
import * as React from "react";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/** Test fixture (not in the nav, not indexed): empty id-card, face, a photo preview, error, disabled and French, one per [data-case] cell, for tests/photo-capture.test.mjs. */
export default function PhotoCaptureFixtures() {
  const [photo, setPhoto] = React.useState<File | null>(null);
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Photo capture fixtures</h1>
      <div data-case="id-card">
        <PhotoCapture label="Photo of your ID card" hint="JPG, PNG or HEIC, up to 1 MB." maxSize={1024 * 1024} value={photo} onPhotoChange={setPhoto} fileName="national-id.jpg" required />
        <output data-part="result">{photo ? `${photo.name} ${photo.type}` : "empty"}</output>
      </div>
      <div data-case="face">
        <PhotoCapture label="Your photo" frame="face" facing="user" fileName="face.jpg" required />
      </div>
      <div data-case="error">
        <PhotoCapture label="In error" error="Add a photo of your ID card" required />
      </div>
      <div data-case="disabled">
        <PhotoCapture label="Disabled" hint="Under review." disabled />
      </div>
      <div data-case="fr" lang="fr">
        <PhotoCapture label="Photo de votre carte d'identité" text={{ title: "Prenez une photo ou choisissez-en une sur votre appareil", choose: "Choisir une photo", take: "Prendre une photo" }} required />
      </div>
    </main>
  );
}
