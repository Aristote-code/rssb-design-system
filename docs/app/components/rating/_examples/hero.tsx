"use client";
import { Rating } from "@/registry/ui/rating";

/* After a visit, a member rates the service at the health facility. */
export function FacilityFeedback() {
  return <Rating label="How was the service at the facility?" text={{ stars: ["Very poor", "Poor", "Okay", "Good", "Excellent"] }} defaultValue={4} required />;
}
