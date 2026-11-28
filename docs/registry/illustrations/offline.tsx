/**
 * RSSB illustration: offline, connection lost. A list with a connection card lifted in front: a
 * globe and three dashed signal bars. While the main action (Try again) is hovered or focused, the
 * card shakes once (still offline), then the signal bars fill one after another. Decorative.
 */
import { Icon } from "../ui/icon";
import { BackCard, Bar, Canvas, LiftedCard, Row, Shake, Signal } from "./parts";

export function OfflineIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="offline" active={active} className={className}>
      <BackCard>
        <span className="block h-32 shrink-0" />
        <Row w="40" />
        <Row w="32" />
        <Row w="40" />
        <Row w="24" />
      </BackCard>
      <LiftedCard className="top-24">
        <Shake className="flex flex-1 items-center gap-8">
          <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-muted text-icon-default">
            <Icon name="global" size={16} />
          </span>
          <div className="flex flex-col gap-4">
            <Bar w="48" />
            <Bar w="24" />
          </div>
          <Signal className="ms-auto" />
        </Shake>
      </LiftedCard>
    </Canvas>
  );
}
