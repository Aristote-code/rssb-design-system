/**
 * RSSB illustration: no claims yet. A member's claims screen (two summary tiles over a list) with a
 * claim card lifted in front of it; the card's receipt slot is empty. While the EmptyState's main
 * action (Start a claim) is hovered or focused, a tap point glides to the slot and presses it, the
 * slot fills, the receipt icon pops in and the card rises. Decorative. Parts and motion: parts.tsx;
 * recipe: README.md.
 */
import { BackCard, Bar, Canvas, DashedSlot, LiftedCard, Pointer, Row, Tile } from "./parts";

export function NoClaimsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-claims" active={active} className={className}>
      <BackCard>
        <div className="flex items-center">
          <Bar w="32" />
          <Bar w="16" h="8" className="ms-auto" />
        </div>
        <div className="flex gap-8">
          <Tile label="16" figure="24" />
          <Tile label="12" figure="16" />
        </div>
        <Row w="32" />
        <Row w="40" />
      </BackCard>
      <LiftedCard className="top-64">
        <DashedSlot icon="receipt-text">
          <Pointer />
        </DashedSlot>
        <div className="flex flex-col gap-4">
          <Bar w="48" />
          <Bar w="24" />
        </div>
        <Bar w="16" h="8" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
