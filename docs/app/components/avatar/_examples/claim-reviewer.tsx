import { Avatar } from "@/registry/ui/avatar";

export function ClaimHistory() {
  return (
    <ol aria-label="Claim CLM-0142 history" className="grid gap-12">
      <li className="flex items-start gap-8 text-caption-regular text-secondary">
        <Avatar size="xs" name="Habimana Eric" decorative />
        <span>
          <span className="text-caption-medium text-primary">Habimana Eric</span> submitted the claim on 4 November 2026
        </span>
      </li>
      <li className="flex items-start gap-8 text-caption-regular text-secondary">
        <Avatar size="xs" name="Ingabire Claudine" decorative />
        <span>
          <span className="text-caption-medium text-primary">Ingabire Claudine</span>, claims officer, asked for a medical report on 6 November
          2026
        </span>
      </li>
      <li className="flex items-start gap-8 text-caption-regular text-secondary">
        <Avatar size="xs" kind="organisation" name="Isoko Health Centre" decorative />
        <span>
          <span className="text-caption-medium text-primary">Isoko Health Centre</span> sent the medical report on 11 November 2026
        </span>
      </li>
    </ol>
  );
}
