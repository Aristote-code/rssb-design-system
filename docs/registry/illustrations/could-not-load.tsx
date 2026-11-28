/**
 * RSSB illustration: could not load (error). A list that failed, its rows dashed, with an error card
 * lifted in front. While the main action (Try again) is hovered or focused, the red error mark turns
 * into a green tick and the rows slide up into the list one after another. Decorative.
 */
import { BackCard, Bar, Canvas, LiftedCard, SlotRow, SwapHolder } from "./parts";

export function CouldNotLoadIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="could-not-load" active={active} className={className}>
      <BackCard className="gap-4">
        <span className="block h-40 shrink-0" />
        <SlotRow w="40" at="3" />
        <SlotRow w="32" at="3.5" />
        <SlotRow w="40" at="4" />
      </BackCard>
      <LiftedCard className="top-24">
        <SwapHolder from={{ icon: "status-error", tone: "error" }} to={{ icon: "tick-circle", tone: "success" }} />
        <div className="flex flex-col gap-4">
          <Bar w="48" />
          <Bar w="32" />
        </div>
        <Bar w="12" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
