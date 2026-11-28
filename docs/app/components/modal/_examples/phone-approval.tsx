"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Spinner } from "@/registry/ui/spinner";

type Status = "waiting" | "approved" | "expired";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
// What a screen reader hears: only at whole minutes and at 30 seconds, never every second.
const spoken = (s: number) => (s > 0 && s % 60 === 0 ? `${s / 60} minute${s === 60 ? "" : "s"} left to approve` : s === 30 ? "30 seconds left to approve" : null);

/**
 * In a product the phone network says when the payment is approved, and the request lasts 2
 * minutes. This demo approves after 6 seconds, or lets a 20-second request expire.
 */
function PayWithMoMo({ outcome, label }: { outcome: "approve" | "expire"; label: string }) {
  const total = outcome === "approve" ? 120 : 20;
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState<Status>("waiting");
  const [left, setLeft] = React.useState(total);
  const [announce, setAnnounce] = React.useState("");
  const [resent, setResent] = React.useState(false);
  // The content changes under the person: move focus to the new main action.
  const next = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (status !== "waiting") next.current?.focus();
  }, [status]);

  React.useEffect(() => {
    if (!open || status !== "waiting") return;
    const tick = window.setInterval(() => {
      setLeft((s) => {
        const next = s - 1;
        if (outcome === "approve" && total - next >= 6) setStatus("approved");
        else if (next <= 0) setStatus("expired");
        const words = spoken(next);
        if (words) setAnnounce(words);
        return Math.max(0, next);
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [open, status, outcome, total]);

  const restart = () => {
    setStatus("waiting");
    setLeft(total);
    setAnnounce("");
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        restart();
        setResent(false);
      }}
    >
      <ModalTrigger>
        <Button variant={outcome === "approve" ? "primary" : "outline"}>{label}</Button>
      </ModalTrigger>
      <ModalContent>
        {status === "waiting" ? (
          <>
            <ModalHeader icon="call">
              <ModalTitle>Approve the payment on your phone</ModalTitle>
              <ModalDescription>We sent a request for RWF 45,000 to MTN MoMo {"078\u00a0***\u00a04512"}. Enter your PIN on the phone to approve it.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col items-center gap-8 text-center">
                <div className="flex items-center gap-8">
                  <Spinner size={20} label="Waiting for approval" showLabel={false} />
                  <span className="text-feature-bold text-primary tabular-nums" aria-hidden="true">
                    {clock(left)}
                  </span>
                </div>
                <span className="text-caption-regular text-secondary">Time left to approve</span>
                <span role="status" aria-live="polite" className="sr-only">
                  {announce}
                </span>
                {total - left >= Math.min(30, total / 4) ? (
                  <p className="m-0 text-caption-regular text-secondary">
                    {resent ? "We sent the request again. " : "No request on your phone? "}
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => {
                        setResent(true);
                        restart();
                      }}
                    >
                      Send again
                    </Button>
                  </p>
                ) : null}
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button variant="outline">Cancel payment</Button>
              </ModalClose>
            </ModalFooter>
          </>
        ) : status === "approved" ? (
          <>
            <ModalHeader icon="tick-circle" iconTone="success">
              <ModalTitle>Payment approved</ModalTitle>
              <ModalDescription>RWF 45,000 was paid for your November 2026 contribution. We sent the receipt by SMS.</ModalDescription>
            </ModalHeader>
            <ModalFooter>
              <ModalClose>
                <Button ref={next}>Done</Button>
              </ModalClose>
            </ModalFooter>
          </>
        ) : (
          <>
            <ModalHeader icon="timer" iconTone="warning">
              <ModalTitle>The payment request expired</ModalTitle>
              <ModalDescription>Nothing was paid. Check that your phone is on and has network, then send the request again.</ModalDescription>
            </ModalHeader>
            <ModalFooter>
              <ModalClose>
                <Button variant="outline">Cancel</Button>
              </ModalClose>
              <Button ref={next} onClick={restart}>
                Send again
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}

export function PhoneApproval() {
  return (
    <div className="flex flex-wrap justify-center gap-12">
      <PayWithMoMo outcome="approve" label="Pay RWF 45,000" />
      <PayWithMoMo outcome="expire" label="Let it expire" />
    </div>
  );
}
