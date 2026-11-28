import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";

export function LinkRows() {
  return (
    <ListRowCardGroup aria-label="Employer branches">
      <ListRowCard href="#branch-kigali" icon="building" title="Kigali head office" description="214 employees · Nyarugenge" />
      <ListRowCard href="#branch-musanze" icon="building" title="Musanze branch" description="38 employees · Musanze" />
    </ListRowCardGroup>
  );
}
