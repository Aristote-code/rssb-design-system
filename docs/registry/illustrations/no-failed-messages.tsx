/**
 * RSSB illustration: no failed messages (success). A list of delivered text messages, each row a grey
 * message icon and its line, with a delivery card lifted in front: a green tick, nothing to resend.
 * While the main action (Show all messages) is hovered or focused, the tick bumps and the card rises.
 * Decorative.
 */
import { BackCard, Bar, Canvas, IconHolder, LiftedCard } from "./parts";
import { Icon } from "../ui/icon";

function MessageRow({ w }: { w: "24" | "32" | "40" }) {
  return (
    <div className="flex h-12 items-center gap-4">
      <span className="flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
        <Icon name="sms" size={16} variant="linear" />
      </span>
      <Bar w={w} />
      <Bar w="8" className="ms-auto" />
    </div>
  );
}

export function NoFailedMessagesIllustration({ active, className }: { active?: boolean; className?: string }) {
  return (
    <Canvas name="no-failed-messages" active={active} className={className}>
      <BackCard className="gap-4">
        <span className="block h-40 shrink-0" />
        <MessageRow w="40" />
        <MessageRow w="32" />
        <MessageRow w="40" />
      </BackCard>
      <LiftedCard className="top-24">
        <IconHolder icon="tick-circle" tone="success" bump />
        <div className="flex flex-col gap-4">
          <Bar w="48" />
          <Bar w="24" />
        </div>
        <span className="ms-auto flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
          <Icon name="sms" size={16} variant="linear" />
        </span>
      </LiftedCard>
    </Canvas>
  );
}
