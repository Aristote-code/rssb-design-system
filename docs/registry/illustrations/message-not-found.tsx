/**
 * RSSB illustration: message not found. A message's page with its details as grey lines and, where
 * the message would be, a dashed bubble: nothing has this reference. A reference card is lifted in
 * front: a grey message icon and the reference. While the main action is hovered or focused, the
 * reference shakes "no" and the empty bubble's question mark pops in. Decorative.
 */
import { BackCard, Bar, Canvas, DashedSlot, Dot, LiftedCard, Shake } from "./parts";
import { Icon } from "../ui/icon";

export function MessageNotFoundIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="message-not-found" active={active} className={className}>
      <BackCard>
        <span className="block h-32 shrink-0" />
        <div className="flex items-end gap-4">
          <Dot size="12" />
          <DashedSlot icon="message-question" className="w-64" />
        </div>
        <Bar w="48" />
        <Bar w="32" />
      </BackCard>
      <LiftedCard className="top-16">
        <Shake className="flex flex-1 items-center gap-8">
          <span className="flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
            <Icon name="sms" size={16} variant="linear" />
          </span>
          <Bar w="48" h="8" />
          <Bar w="16" className="ms-auto" />
        </Shake>
      </LiftedCard>
    </Canvas>
  );
}
