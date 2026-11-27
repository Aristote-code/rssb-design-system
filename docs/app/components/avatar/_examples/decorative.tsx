import { Avatar } from "@/registry/ui/avatar";

export function ReviewedBy() {
  return (
    <p className="flex items-center gap-8 text-caption-regular text-secondary">
      <Avatar size="xs" name="Ingabire Claudine" decorative />
      <span>
        Reviewed by <span className="text-caption-medium text-primary">Ingabire Claudine</span>
      </span>
    </p>
  );
}
