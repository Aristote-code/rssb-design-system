/**
 * RSSB illustration: no notifications. A settings list with a notification row lifted in front and
 * an empty round slot. While the main action is hovered or focused, the slot fills, the bell pops in
 * and then rings (a short shake). Decorative.
 */
import { BackCard, Bar, Canvas, DashedSlot, LiftedCard, Row, Shake } from "./parts";

export function NoNotificationsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-notifications" active={active} className={className}>
      <BackCard>
        <Bar w="32" />
        <span className="block h-24 shrink-0" />
        <Row w="40" />
        <Row w="32" />
        <Row w="40" />
      </BackCard>
      <LiftedCard className="top-32">
        <Shake late>
          <DashedSlot round icon="notification" />
        </Shake>
        <div className="flex flex-col gap-4">
          <Bar w="48" />
          <Bar w="32" />
        </div>
        <Bar w="12" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
