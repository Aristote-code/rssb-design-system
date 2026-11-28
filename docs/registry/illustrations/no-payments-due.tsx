/**
 * RSSB illustration: no payments due (success). A payments summary lifted over the payments list,
 * with a green tick: everything is paid. While the main action (View payment history) is hovered or
 * focused, the tick bumps and past payments slide up into the list one after another. Decorative.
 */
import { BackCard, Bar, Canvas, IconHolder, LiftedCard, SlotRow } from "./parts";

export function NoPaymentsDueIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-payments-due" active={active} className={className}>
      <BackCard className="gap-4">
        <span className="block h-40 shrink-0" />
        <SlotRow w="40" at="3" />
        <SlotRow w="32" at="3.5" />
        <SlotRow w="40" at="4" />
      </BackCard>
      <LiftedCard className="top-24">
        <IconHolder icon="tick-circle" tone="success" bump />
        <div className="flex flex-col gap-4">
          <Bar w="48" />
          <Bar w="24" />
        </div>
        <Bar w="16" h="8" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
