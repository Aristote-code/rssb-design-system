import { Badge } from "@/registry/ui/badge";

/* The rare badge that must be seen first: the tone's strong fill with white text. Primary for a
   count that waits on the person, error for something overdue on a record. */
export function SolidBadges() {
  return (
    <div className="flex flex-wrap items-center gap-12">
      <Badge variant="primary" appearance="solid">
        3<span className="sr-only"> new</span>
      </Badge>
      <Badge variant="error" appearance="solid" size="md" showIcon>
        Overdue
      </Badge>
      <Badge variant="error" appearance="solid" showDot>
        2 overdue
      </Badge>
    </div>
  );
}
