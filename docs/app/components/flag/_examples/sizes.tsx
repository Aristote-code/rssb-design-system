import { Flag } from "@/registry/ui/flag";

/* 20 beside body text (the default), 16 beside caption text. */
export function FlagSizes() {
  return (
    <div className="flex flex-col gap-16">
      <p className="m-0 flex items-center gap-8 text-content-regular text-primary">
        <Flag code="UG" size={20} />
        Uganda
      </p>
      <p className="m-0 flex items-center gap-8 text-caption-regular text-secondary">
        <Flag code="UG" size={16} />
        Uganda
      </p>
    </div>
  );
}
