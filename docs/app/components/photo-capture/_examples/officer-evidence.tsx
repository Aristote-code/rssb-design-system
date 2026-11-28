"use client";
import * as React from "react";
import { Button } from "@/registry/ui/button";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* Claims officer on a site visit: a photo of the scene, taken with the tablet's back camera. */
export function OfficerEvidence() {
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [tried, setTried] = React.useState(false);
  return (
    <form
      noValidate
      className="flex flex-col gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
      }}
    >
      <PhotoCapture label="Photo of the accident scene" hint="Show where it happened. JPG or PNG, up to 10 MB." frame="document" maxSize={10 * 1024 * 1024} value={photo} onPhotoChange={setPhoto} error={tried && !photo ? "Add a photo of the accident scene" : undefined} fileName="site-visit-CLM-2026-04811.jpg" required />
      <div>
        <Button type="submit">Save site visit</Button>
      </div>
    </form>
  );
}
