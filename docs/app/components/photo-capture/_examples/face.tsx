"use client";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* frame="face" with the front camera: a member's photo for the medical insurance card. */
export function Face() {
  return <PhotoCapture label="Your photo for the medical insurance card" hint="Face the camera with nothing covering your face. JPG or PNG." frame="face" facing="user" fileName="member-photo.jpg" required />;
}
