/**
 * RSSB illustration: no statements. A contributions chart whose latest year is still a dashed bar,
 * with a statement row lifted in front and its period still dashed. While the main action is hovered
 * or focused, the year's bar fills and the statement's period appears. Decorative.
 */
import { Icon } from "../ui/icon";
import { BackCard, Bar, Canvas, ChartBars, FillBar, LiftedCard } from "./parts";

export function NoStatementsIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-statements" active={active} className={className}>
      <BackCard>
        <Bar w="32" />
        <ChartBars />
      </BackCard>
      <LiftedCard className="top-64">
        <span className="flex size-24 shrink-0 items-center justify-center rounded-md bg-muted text-icon-default">
          <Icon name="document-text" size={16} />
        </span>
        <div className="flex flex-col gap-4">
          <Bar w="40" />
          <Bar w="24" />
        </div>
        <FillBar w="24" at="2" className="ms-auto" />
      </LiftedCard>
    </Canvas>
  );
}
