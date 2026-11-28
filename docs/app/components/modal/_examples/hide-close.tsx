"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const WARN_FOR = 120; // seconds left when the warning opens

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
// Read out at whole minutes and at 30 seconds only; the clock itself is not a live region.
const spoken = (s: number) => (s > 0 && s % 60 === 0 ? `Your session ends in ${s / 60} minute${s === 60 ? "" : "s"}` : s === 30 ? "Your session ends in 30 seconds" : null);

export function SessionEnding() {
  const [open, setOpen] = React.useState(false);
  const [left, setLeft] = React.useState(WARN_FOR);
  const [announce, setAnnounce] = React.useState("");
  const [signedOut, setSignedOut] = React.useState(false);
  const signIn = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (signedOut) signIn.current?.focus();
  }, [signedOut]);

  React.useEffect(() => {
    if (!open || signedOut) return;
    const tick = window.setInterval(() => {
      setLeft((s) => {
        const next = Math.max(0, s - 1);
        const words = spoken(next);
        if (words) setAnnounce(words);
        if (next === 0) setSignedOut(true);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [open, signedOut]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    setLeft(WARN_FOR);
    setAnnounce("");
    setSignedOut(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="timer">
          Show session warning
        </Button>
      </ModalTrigger>
      {/* hideClose: the footer is the way out. Escape stays the safe choice: stay signed in. */}
      <ModalContent hideClose>
        {signedOut ? (
          <>
            <ModalHeader icon="logout" iconTone="warning">
              <ModalTitle>You were signed out</ModalTitle>
              <ModalDescription>We signed you out after 15 minutes without activity. Sign in again to carry on.</ModalDescription>
            </ModalHeader>
            <ModalFooter>
              <ModalClose>
                <Button ref={signIn}>Sign in again</Button>
              </ModalClose>
            </ModalFooter>
          </>
        ) : (
          <>
            <ModalHeader icon="timer" iconTone="warning">
              <ModalTitle>
                Your session ends in <span className="tabular-nums">{clock(left)}</span>
              </ModalTitle>
              <ModalDescription>We sign you out after 15 minutes without activity to protect your account. Anything you have not saved will be lost.</ModalDescription>
            </ModalHeader>
            <span role="status" aria-live="polite" className="sr-only">
              {announce}
            </span>
            <ModalFooter>
              <ModalClose>
                <Button variant="outline">Sign out</Button>
              </ModalClose>
              <ModalClose>
                <Button>Stay signed in</Button>
              </ModalClose>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
