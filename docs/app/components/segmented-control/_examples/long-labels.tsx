import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

export function ViewFrench() {
  return (
    <SegmentedControl aria-label="Afficher les cotisations" defaultValue="mois" className="w-full" lang="fr">
      <SegmentedControlItem value="mois">Par mois</SegmentedControlItem>
      <SegmentedControlItem value="trimestre">Par trimestre</SegmentedControlItem>
      <SegmentedControlItem value="employeur">Par employeur</SegmentedControlItem>
    </SegmentedControl>
  );
}
