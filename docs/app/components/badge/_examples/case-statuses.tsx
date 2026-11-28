import { Badge, badgeStatusVariants, type BadgeStatus } from "@/registry/ui/badge";

/* The words come from the translation files; the variant always comes from badgeStatusVariants. */
const statuses: { status: BadgeStatus; label: string }[] = [
  { status: "pending", label: "Pending" },
  { status: "in-review", label: "In review" },
  { status: "changes-requested", label: "Changes requested" },
  { status: "approved", label: "Approved" },
  { status: "rejected", label: "Rejected" },
  { status: "paid", label: "Paid" },
];

export function CaseStatuses() {
  return (
    <ul aria-label="Case statuses" className="m-0 flex list-none flex-wrap items-center gap-8 p-0">
      {statuses.map(({ status, label }) => (
        <li key={status} className="flex">
          <Badge variant={badgeStatusVariants[status]} showDot>
            {label}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
