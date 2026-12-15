"use client";

import { useState } from "react";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import * as Set from "@/registry/illustrations";

const SET = {
  "no-claims": Set.NoClaimsIllustration,
  "no-contributions": Set.NoContributionsIllustration,
  "no-dependants": Set.NoDependantsIllustration,
  "no-documents": Set.NoDocumentsIllustration,
  "no-statements": Set.NoStatementsIllustration,
  "no-payments-due": Set.NoPaymentsDueIllustration,
  "no-results": Set.NoResultsIllustration,
  "no-notifications": Set.NoNotificationsIllustration,
  "no-employees": Set.NoEmployeesIllustration,
  "no-appointments": Set.NoAppointmentsIllustration,
  "could-not-load": Set.CouldNotLoadIllustration,
  "awaiting-review": Set.AwaitingReviewIllustration,
  "no-bank-account": Set.NoBankAccountIllustration,
  "no-messages": Set.NoMessagesIllustration,
  "no-failed-messages": Set.NoFailedMessagesIllustration,
  "message-not-found": Set.MessageNotFoundIllustration,
  "no-activity": Set.NoActivityIllustration,
  "no-vouchers": Set.NoVouchersIllustration,
  offline: Set.OfflineIllustration,
  "no-access": Set.NoAccessIllustration,
  maintenance: Set.MaintenanceIllustration,
} as const;
export type IllustrationId = keyof typeof SET;

/* One gallery tile: the illustration, live. Pointing at it plays the motion its EmptyState plays
   while the main action is hovered or focused. */
export function IllustrationTile({ id }: { id: IllustrationId }) {
  const [active, setActive] = useState(false);
  const Illustration = SET[id];
  return (
    <ExampleWidth id={id} width="fit">
      <div className="flex justify-center p-16" onPointerEnter={() => setActive(true)} onPointerLeave={() => setActive(false)}>
        <Illustration active={active} />
      </div>
    </ExampleWidth>
  );
}
