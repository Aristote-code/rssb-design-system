"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { Confirmation } from "@/registry/ui/confirmation";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/registry/ui/modal";
import { PageHeader } from "@/registry/ui/page-header";
import { PhoneInput } from "@/registry/ui/phone-input";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { Spinner } from "@/registry/ui/spinner";
import { SummaryTotal } from "@/registry/ui/summary-total";

type Step = "review" | "waiting" | "paid";

/* L5 Form, payment: the bill and the total first (SummaryTotal), how to pay as selectable cards
   with the phone number as a follow-up, one Pay Button that repeats the amount. Waiting on the
   phone is a Modal that cannot be closed by accident and says what to do on the phone; the
   receipt replaces the page (Confirmation with the reference and the download). */
export function PayContributions() {
  const [step, setStep] = React.useState<Step>("review");
  const [method, setMethod] = React.useState("momo");
  const [phone, setPhone] = React.useState<string | null>("+250788301442");
  const [error, setError] = React.useState<string>();

  React.useEffect(() => {
    if (step !== "waiting") return;
    const t = window.setTimeout(() => setStep("paid"), 2500);
    return () => window.clearTimeout(t);
  }, [step]);

  if (step === "paid")
    return (
      <Confirmation
        titleAs="h2"
        title="RWF 2,184,000 paid"
        description="Umucyo Builders Ltd paid November 2026 contributions with MTN MoMo on 29 November 2026."
        reference="PAY-2026-11-03318"
        nextSteps={["The receipt is also in Payments, and we sent it by SMS.", "Your employees see the contribution on their statements within 2 days."]}
        actions={
          <>
            <Button variant="outline" leadingIcon="document-download">Download receipt</Button>
            <Button asChild><a href="#payments">Go to payments</a></Button>
          </>
        }
      />
    );

  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" backHref="#payments" backLabel="Payments" title="Pay November contributions" description="Due by 15 December 2026." />
      <form
        noValidate
        className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-24"
        onSubmit={(e) => {
          e.preventDefault();
          if (method === "momo" && !phone) setError("Enter the mobile money number that pays");
          else setStep("waiting");
        }}
      >
        <div className="flex flex-col gap-24">
          <RadioGroup legend="How do you want to pay?" required value={method} onValueChange={setMethod}>
            <CardSelectable icon="wallet-money">
              <Radio
                value="momo"
                label="Mobile money"
                description="MTN MoMo or Airtel Money. The phone gets the request; you approve it there."
                reveal={<PhoneInput label="Mobile money number" required value={phone} onValueChange={(v) => { setPhone(v); setError(undefined); }} error={error} />}
              />
            </CardSelectable>
            <CardSelectable icon="bank">
              <Radio value="bank" label="Bank transfer" description="Takes up to 2 working days. We give you the reference to use." />
            </CardSelectable>
          </RadioGroup>
          <ActionFooter>
            <Button type="button" variant="outline">Cancel</Button>
            <Button type="submit">Pay RWF 2,184,000</Button>
          </ActionFooter>
        </div>
        <SummaryTotal
          title="November 2026"
          titleAs="h3"
          items={[
            { label: "Pension (24 employees)", value: "RWF 1,092,000" },
            { label: "Occupational hazards", value: "RWF 327,600" },
            { label: "Maternity leave", value: "RWF 218,400" },
            { label: "Medical scheme", value: "RWF 546,000" },
          ]}
          label="You pay"
          value="RWF 2,184,000"
        />
      </form>

      <Modal open={step === "waiting"} onOpenChange={(o) => !o && setStep("review")}>
        <ModalContent size="sm" dismissible={false}>
          <ModalHeader icon="wallet-money">
            <ModalTitle>Approve the payment on your phone</ModalTitle>
            <ModalDescription>We sent a request for RWF 2,184,000 to +250 788 301 442. Enter your mobile money PIN there.</ModalDescription>
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-16">
              <Spinner label="Waiting for your approval" showLabel />
              <Alert variant="info">No request on your phone? Dial *182*7*1# and choose Pending payments.</Alert>
            </div>
          </ModalBody>
          <ModalFooter>
            <ModalClose>
              <Button type="button" variant="outline">Cancel payment</Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
