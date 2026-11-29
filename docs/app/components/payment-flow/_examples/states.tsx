"use client";

import { NoAccessIllustration, NoPaymentsDueIllustration } from "@/registry/illustrations";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

/* Loading the bill: the total's shape; Pay waits for the amount. */
export function PaymentLoading() {
  return (
    <SkeletonGroup label="Loading what you owe" className="flex flex-col gap-16">
      <Skeleton textStyle="feature-bold" className="w-1/2" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
    </SkeletonGroup>
  );
}

/* Nothing to pay: say so, and when the next amount is due. */
export function PaymentNothingDue() {
  return <EmptyState media={<NoPaymentsDueIllustration />} title="Nothing to pay" description="November is paid. December contributions are due by 15 January 2027." />;
}

/* The phone declined or did not answer: what happened, nothing was taken, and the way to try again. */
export function PaymentDeclined() {
  return (
    <Alert variant="error" title="The payment was not approved" live="assertive" actions={<Button size="sm" variant="link">Try again</Button>}>
      No money was taken. The request expires after 2 minutes; check that the phone is on and has enough balance.
    </Alert>
  );
}

/* Only the account's administrator pays: say who, and what this person can do. */
export function PaymentNoAccess() {
  return (
    <EmptyState
      media={<NoAccessIllustration />}
      title="Only your administrator can pay"
      description="Uwase Mutoni pays contributions for Umucyo Builders Ltd. You can download the invoice and send it to her."
      actions={<Button variant="secondary" leadingIcon="document-download">Download invoice</Button>}
    />
  );
}

/* Paid by bank transfer: not paid yet. Say what to use as the reference and when it shows. */
export function PaymentBankPending() {
  return (
    <Alert variant="info" title="Use PAY-2026-11-03318 as the transfer reference">
      Pay RWF 2,184,000 to RSSB, Bank of Kigali 00040-0695831-12. The payment shows here within 2 working days.
    </Alert>
  );
}
