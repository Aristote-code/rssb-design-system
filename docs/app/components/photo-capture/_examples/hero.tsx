"use client";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* A member adds a photo of their national ID card: Take photo opens the camera, Choose photo the device. */
export function IdCardPhoto() {
  return <PhotoCapture label="Photo of your national ID card" hint="JPG, PNG or HEIC, up to 10 MB. All four corners showing." maxSize={10 * 1024 * 1024} fileName="national-id.jpg" required />;
}
