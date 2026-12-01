import { Flag } from "@/registry/ui/flag";

/* A country with no drawing in the set shows its two letters in the same round space. */
export function FlagFallback() {
  return (
    <p className="m-0 flex items-center gap-8 text-content-regular text-primary">
      <Flag code="GH" />
      Ghana
    </p>
  );
}
