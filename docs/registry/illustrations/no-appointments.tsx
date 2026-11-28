/**
 * RSSB illustration: no appointments. A month calendar with one dashed day, and an appointment card
 * lifted at the bottom with its time still dashed. While the main action (Book an appointment) is
 * hovered or focused, a tap point presses the day, it fills, and the appointment's time appears.
 * Decorative.
 */
import { Icon } from "../ui/icon";
import { BackCard, Bar, Canvas, CalendarGrid, FillBar, LiftedCard } from "./parts";

export function NoAppointmentsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-appointments" active={active} className={className}>
      <BackCard>
        <div className="flex items-center">
          <Bar w="32" />
          <Bar w="12" className="ms-auto" />
        </div>
        <CalendarGrid pointer />
      </BackCard>
      <LiftedCard className="bottom-4">
        <span className="flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
          <Icon name="clock" size={16} />
        </span>
        <div className="flex flex-col gap-4">
          <Bar w="40" />
          <Bar w="24" />
        </div>
        <FillBar w="24" at="3" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
