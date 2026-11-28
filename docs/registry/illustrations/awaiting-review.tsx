/**
 * RSSB illustration: awaiting review (pending). An application screen with a review card lifted in
 * front: an amber clock and a progress track a third full. While the main action is hovered or
 * focused, the clock bumps and the track moves on to two thirds. Decorative.
 */
import { BackCard, Bar, Canvas, IconHolder, LiftedCard, Progress, Row, Tile } from "./parts";

export function AwaitingReviewIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="awaiting-review" active={active} className={className}>
      <BackCard>
        <Bar w="40" />
        <div className="flex gap-8">
          <Tile label="16" figure="24" />
          <Tile label="24" figure="16" />
        </div>
        <Row w="32" />
        <Row w="40" />
      </BackCard>
      <LiftedCard className="top-64">
        <IconHolder icon="clock" tone="warning" bump />
        <div className="flex flex-1 flex-col gap-8">
          <Bar w="48" />
          <Progress tone="warning" />
        </div>
      </LiftedCard>
    </Canvas>
  );
}
