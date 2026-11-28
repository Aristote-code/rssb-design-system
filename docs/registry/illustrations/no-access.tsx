/**
 * RSSB illustration: no access (403). A page of records behind, with an access card lifted in front:
 * an indigo lock and two grey lines where the content would be. While the main action is hovered or
 * focused, the lock bumps and the card shakes "no" after it: the page stays closed to this account.
 * Decorative. Parts and motion: parts.tsx; recipe: README.md.
 */
import { BackCard, Bar, Canvas, IconHolder, LiftedCard, Row, Shake, Tile } from "./parts";

export function NoAccessIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-access" active={active} className={className}>
      <BackCard>
        <Bar w="40" />
        <div className="flex gap-8">
          <Tile label="16" figure="24" />
          <Tile label="24" figure="16" />
        </div>
        <Row w="32" />
        <Row w="40" />
      </BackCard>
      <LiftedCard className="top-48">
        <Shake late className="flex flex-1 items-center gap-8">
          <IconHolder icon="lock" tone="brand" bump />
          <div className="flex flex-col gap-4">
            <Bar w="48" />
            <Bar w="32" />
          </div>
        </Shake>
      </LiftedCard>
    </Canvas>
  );
}
