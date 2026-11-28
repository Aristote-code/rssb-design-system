/**
 * RSSB illustration: no search results. A list screen with its search field lifted in front of it:
 * a query and an indigo caret, and dashed rows where results would be. While the EmptyState's main
 * action (Clear search) is hovered or focused, the caret types a little more, the field shakes "no",
 * the query clears and rows slide up into the list one after another. Decorative. Parts and motion:
 * parts.tsx; recipe: README.md.
 */
import { BackCard, Canvas, LiftedCard, SearchBar, SlotRow } from "./parts";

export function NoResultsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-results" active={active} className={className}>
      <BackCard className="gap-4">
        <span className="block h-40 shrink-0" />
        <SlotRow w="40" at="3" />
        <SlotRow w="32" at="3.5" />
        <SlotRow w="40" at="4" />
      </BackCard>
      <LiftedCard className="top-24">
        <SearchBar query="40" story />
      </LiftedCard>
    </Canvas>
  );
}
