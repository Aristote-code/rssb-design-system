import { Rating } from "@/registry/ui/rating";

/* Read-only: the average, halves drawn, with the figure and how many ratings it is from. */
export function ReadOnly() {
  return <Rating readOnly label="Kibagabaga Hospital" value={4.5} count={128} />;
}
