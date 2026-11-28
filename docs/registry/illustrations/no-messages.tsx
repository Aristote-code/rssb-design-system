/**
 * RSSB illustration: no messages or notes. An empty conversation (a contact at the top) with the
 * message field lifted at the bottom: a draft and a blinking caret. While the main action is hovered
 * or focused, the caret types, the draft is sent and the conversation fills: your message slides up,
 * then a reply. Decorative.
 */
import { Appear, BackCard, Bar, Bubble, Canvas, Composer, Dot, LiftedCard } from "./parts";

export function NoMessagesIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-messages" active={active} className={className}>
      <BackCard>
        <div className="flex items-center gap-4">
          <Dot size="12" />
          <Bar w="32" />
        </div>
        <div className="flex flex-col gap-4">
          <Appear at="3.5" className="flex">
            <Bubble mine w="40" />
          </Appear>
          <Appear at="4" className="flex">
            <Bubble w="24" />
          </Appear>
        </div>
      </BackCard>
      <LiftedCard className="bottom-4">
        <Composer />
      </LiftedCard>
    </Canvas>
  );
}
