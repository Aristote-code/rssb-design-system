/**
 * RSSB illustration: no employees on the payroll. A payroll table header lifted over dashed rows,
 * with an empty add slot at its end. While the main action (Add employee) is hovered or focused, a
 * tap point presses the slot, the user-add icon pops in and employee rows slide up into the table.
 * Decorative.
 */
import { Icon } from "../ui/icon";
import { BackCard, Bar, Canvas, DashedSlot, LiftedCard, Pointer, SlotRow } from "./parts";

export function NoEmployeesIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-employees" active={active} className={className}>
      <BackCard className="gap-4">
        <span className="block h-40 shrink-0" />
        <SlotRow w="32" at="3" />
        <SlotRow w="40" at="3.5" />
        <SlotRow w="24" at="4" />
      </BackCard>
      <LiftedCard className="top-24">
        <span className="flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
          <Icon name="people" size={16} />
        </span>
        <div className="flex flex-col gap-4">
          <Bar w="48" />
          <Bar w="32" />
        </div>
        <DashedSlot icon="user-add" className="ms-auto">
          <Pointer from="start" />
        </DashedSlot>
      </LiftedCard>
    </Canvas>
  );
}
