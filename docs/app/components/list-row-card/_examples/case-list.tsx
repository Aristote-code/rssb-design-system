import { Badge, badgeStatusVariants, type BadgeStatus } from "@/registry/ui/badge";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

const cases: { id: string; member: string; type: string; status: BadgeStatus; label: string }[] = [
  { id: "OH260600011", member: "Niyonzima Jean Bosco", type: "Occupational hazard · Opened 3 Nov", status: "in-review", label: "In review" },
  { id: "OH260600009", member: "Uwimana Aline", type: "Occupational hazard · Opened 1 Nov", status: "changes-requested", label: "Changes requested" },
  { id: "PA260500017", member: "Habimana Eric", type: "Old-age pension · Opened 28 Oct", status: "pending", label: "Pending" },
];

export function CaseList() {
  return (
    <ListRowCardGroup aria-label="Cases assigned to you">
      {cases.map((c, i) => (
        <ListRowCard
          key={c.id}
          href={`#case-${c.id}`}
          selected={i === 0}
          icon="document-text"
          title={c.member}
          description={`${c.id} · ${c.type}`}
          badge={
            <Badge variant={badgeStatusVariants[c.status]} showDot>
              {c.label}
            </Badge>
          }
        />
      ))}
    </ListRowCardGroup>
  );
}
