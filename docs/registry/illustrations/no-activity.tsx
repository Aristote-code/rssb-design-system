/**
 * RSSB illustration: no activity recorded yet (an audit log, an activity history). A log screen with
 * its timeline still empty: markers down a line, a dashed row beside each where an entry goes. Above
 * it, a record card is lifted in front with an empty slot where the first entry's icon goes. While the main
 * action is hovered or focused, the slot fills, the clipboard pops in and the entries (who, what,
 * when) slide up into the rows one after another. Decorative.
 */
import { BackCard, Bar, Canvas, DashedSlot, LiftedCard, SlotRow } from "./parts";

/** One place in the log: a marker on the timeline and the dashed row its entry slides into. */
function Entry({ w, at }: { w: "24" | "32" | "40"; at: "3" | "3.5" | "4" }) {
  return (
    <div className="relative flex items-center gap-4">
      <span className="block size-8 shrink-0 rounded-full border border-default bg-surface" />
      <SlotRow w={w} at={at} className="flex-1" />
    </div>
  );
}

export function NoActivityIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-activity" active={active} className={className}>
      <BackCard>
        <span className="block h-40 shrink-0" />
        <div className="relative flex flex-col gap-4">
          {/* The timeline: a line through the markers, behind them. */}
          <span className="absolute inset-y-4 start-4 border-s border-default" />
          <Entry w="40" at="3" />
          <Entry w="32" at="3.5" />
          <Entry w="24" at="4" />
        </div>
      </BackCard>
      <LiftedCard className="top-16">
        <DashedSlot icon="clipboard-text" />
        <div className="flex flex-col gap-4">
          <Bar w="48" />
          <Bar w="24" />
        </div>
        <Bar w="12" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
