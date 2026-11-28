/**
 * RSSB illustration: no contributions declared. An employer's salaries list with a declaration card
 * lifted in front: an empty receipt slot and a dashed total. While the main action (Declare salaries)
 * is hovered or focused, a tap point presses the slot, it fills, the receipt-add icon pops in and the
 * declared total appears. Decorative. Parts and motion: parts.tsx.
 */
import { BackCard, Bar, Canvas, DashedSlot, FillBar, LiftedCard, Pointer, Row } from "./parts";

export function NoContributionsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-contributions" active={active} className={className}>
      <BackCard>
        <div className="flex items-center">
          <Bar w="40" />
          <Bar w="16" h="8" className="ms-auto" />
        </div>
        <Row w="32" value="16" />
        <Row w="40" value="16" />
        <Row w="24" value="16" />
      </BackCard>
      <LiftedCard className="top-64">
        <DashedSlot icon="receipt-add">
          <Pointer />
        </DashedSlot>
        <div className="flex flex-col gap-4">
          <Bar w="40" />
          <Bar w="24" />
        </div>
        <FillBar w="24" at="3" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
