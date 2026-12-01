import { Badge } from "@/registry/ui/badge";

/* The rare badge that must be seen first: the tone's strong fill with white text. Every tone has
   one: primary for a count that waits on the person, error for something overdue on a record,
   warning for something due today, success for a payment that has gone through, neutral for a
   record that is closed. */
export function SolidBadges() {
  return (
    <div className="flex flex-wrap items-center gap-12">
      <Badge variant="primary" appearance="solid">
        3<span className="sr-only"> new</span>
      </Badge>
      <Badge variant="error" appearance="solid" size="md" showIcon>
        Overdue
      </Badge>
      <Badge variant="warning" appearance="solid" showIcon>
        Due today
      </Badge>
      <Badge variant="success" appearance="solid" showIcon>
        Paid
      </Badge>
      <Badge variant="neutral" appearance="solid" showDot>
        Closed
      </Badge>
    </div>
  );
}
