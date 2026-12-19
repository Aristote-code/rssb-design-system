import { Badge } from "@/registry/ui/badge";

/* The rare badge that must be seen first: the tone's strong fill with white text. Every tone has
   one: primary for a count that waits on the person, error for something overdue on a record,
   warning for something due today, success for a payment that has gone through, neutral for a
   record that is closed. */
export function SolidBadges() {
  return (
    <div className="flex flex-wrap items-center gap-12">
      <Badge tone="primary" variant="solid">
        3<span className="sr-only"> new</span>
      </Badge>
      <Badge tone="error" variant="solid" size="md" showIcon>
        Overdue
      </Badge>
      <Badge tone="warning" variant="solid" showIcon>
        Due today
      </Badge>
      <Badge tone="success" variant="solid" showIcon>
        Paid
      </Badge>
      <Badge tone="neutral" variant="solid" showDot>
        Closed
      </Badge>
    </div>
  );
}
