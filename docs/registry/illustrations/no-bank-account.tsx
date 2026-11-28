/**
 * RSSB illustration: no bank account added. Payment settings with an account card lifted in front:
 * an empty bank slot and the account number still dashed. While the main action (Add bank account) is
 * hovered or focused, a tap point presses the slot, the bank icon pops in and the number's groups
 * appear one after another. Decorative.
 */
import { BackCard, Bar, Canvas, DashedSlot, FillBar, LiftedCard, Pointer, Row } from "./parts";

export function NoBankAccountIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-bank-account" active={active} className={className}>
      <BackCard>
        <Bar w="40" />
        <Row w="32" />
        <Row w="40" />
        <Row w="24" />
        <Row w="32" />
      </BackCard>
      <LiftedCard className="top-48">
        <DashedSlot icon="bank">
          <Pointer />
        </DashedSlot>
        <div className="flex flex-col gap-8">
          <Bar w="40" />
          <div className="flex gap-4">
            <FillBar w="16" h="4" at="3" />
            <FillBar w="16" h="4" at="3.5" />
            <FillBar w="16" h="4" at="4" />
          </div>
        </div>
      </LiftedCard>
    </Canvas>
  );
}
