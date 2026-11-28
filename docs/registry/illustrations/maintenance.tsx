/**
 * RSSB illustration: down for maintenance. A summary screen behind, with a work card lifted in front: a
 * grey settings wheel, a line of text and a progress track a third full. While the main action
 * (Check status) is hovered or focused, the track moves on to two thirds: the work is under way.
 * Decorative. Parts and motion: parts.tsx; recipe: README.md.
 */
import { Icon } from "../ui/icon";
import { BackCard, Bar, Canvas, LiftedCard, Progress, Row, Tile } from "./parts";

export function MaintenanceIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="maintenance" active={active} className={className}>
      <BackCard>
        <Bar w="32" />
        <div className="flex gap-8">
          <Tile label="24" figure="16" />
          <Tile label="16" figure="24" />
        </div>
        <Row w="40" />
        <Row w="24" />
      </BackCard>
      <LiftedCard className="top-64">
        <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-muted text-icon-default">
          <Icon name="setting-2" size={16} />
        </span>
        <div className="flex flex-1 flex-col gap-8">
          <Bar w="48" />
          <Progress tone="brand" />
        </div>
      </LiftedCard>
    </Canvas>
  );
}
