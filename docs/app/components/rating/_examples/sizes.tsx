import { Rating } from "@/registry/ui/rating";

/* sm 16 in a list row, md 20 in a form, lg 24 when it is the one question on the screen. */
export function Sizes() {
  return (
    <div className="flex flex-col items-start gap-16">
      <Rating readOnly size="sm" label="Small" value={3.5} />
      <Rating readOnly size="md" label="Medium" value={3.5} />
      <Rating readOnly size="lg" label="Large" value={3.5} />
    </div>
  );
}
