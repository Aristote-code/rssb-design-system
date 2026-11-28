/**
 * RSSB illustration: no dependants. A member's profile with a family card lifted in front: the
 * member's avatar beside an empty round slot. While the main action (Add dependant) is hovered or
 * focused, a tap point presses the slot, it fills and the user-add icon pops in. Decorative.
 */
import { BackCard, Bar, Canvas, DashedSlot, Dot, LiftedCard, Pointer, Tile } from "./parts";

export function NoDependantsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-dependants" active={active} className={className}>
      <BackCard>
        <div className="flex items-center gap-8">
          <Dot size="16" />
          <div className="flex flex-col gap-4">
            <Bar w="32" />
            <Bar w="24" />
          </div>
        </div>
        <div className="flex gap-8">
          <Tile label="16" figure="24" />
          <Tile label="12" figure="16" />
        </div>
      </BackCard>
      <LiftedCard className="top-64">
        <span className="block size-24 shrink-0 rounded-full bg-muted" />
        <DashedSlot round icon="user-add" className="-ms-4">
          <Pointer />
        </DashedSlot>
        <div className="flex flex-col gap-4">
          <Bar w="40" />
          <Bar w="24" />
        </div>
        <Bar w="12" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
