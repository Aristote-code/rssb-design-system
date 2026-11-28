"use client";
import { Rating } from "@/registry/ui/rating";

/* The question at each size: each star is a target as tall as a control (36, 40, 48). */
export function InputSizes() {
  return (
    <div className="flex flex-col gap-24">
      <Rating size="sm" label="Waiting time" defaultValue={2} hideNecessity />
      <Rating size="md" label="Cleanliness" defaultValue={3} hideNecessity />
      <Rating size="lg" label="Staff" defaultValue={5} hideNecessity />
    </div>
  );
}
