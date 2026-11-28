/**
 * RSSB illustration: no vouchers. A benefits screen with a medical voucher lifted in front: a stub
 * with an empty slot, a dashed tear line and the voucher's value still dashed. While the main action
 * is hovered or focused, a tap point presses the slot, the health icon pops in and the value appears.
 * Decorative.
 */
import { BackCard, Bar, Canvas, DashedSlot, FillBar, LiftedCard, Pointer, Row, Tile } from "./parts";

export function NoVouchersIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-vouchers" active={active} className={className}>
      <BackCard>
        <Bar w="32" />
        <div className="flex gap-8">
          <Tile label="16" figure="24" />
          <Tile label="12" figure="16" />
        </div>
        <Row w="40" />
      </BackCard>
      <LiftedCard className="top-64">
        <DashedSlot icon="health">
          <Pointer />
        </DashedSlot>
        <span className="block h-24 shrink-0 border-s border-dashed border-default" />
        <div className="flex flex-col gap-4">
          <Bar w="40" />
          <Bar w="24" />
        </div>
        <FillBar w="16" at="3" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
