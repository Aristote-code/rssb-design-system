"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { Checkbox } from "@/registry/ui/checkbox";
import { Confirmation } from "@/registry/ui/confirmation";
import { PageHeader } from "@/registry/ui/page-header";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* L5 Form, single task: one thing to do, on one page. Why and by when (an Alert), the one input
   (a photo of the pensioner's face), the declaration they confirm, one Send button. The other way
   to do it (a branch visit) sits beside it. Sent: a Confirmation with what happens next. */
export function LifeCertificate() {
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [agreed, setAgreed] = React.useState(false);
  const [errors, setErrors] = React.useState<{ photo?: string; agreed?: string }>({});
  const [sent, setSent] = React.useState(false);

  if (sent)
    return (
      <Confirmation
        titleAs="h2"
        title="Life certificate sent"
        description="We check your photo within 2 working days and tell you by SMS."
        reference="LC-2026-10233419K"
        nextSteps={["Your pension keeps being paid on the 5th of each month.", "Your next life certificate is due in November 2027."]}
        actions={<Button asChild><a href="#home">Back to home</a></Button>}
      />
    );

  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" backHref="#home" backLabel="Home" title="Send your life certificate" description="Once a year, so we keep paying your pension." />
      <Alert variant="warning" title="Due by 31 December 2026">
        If we do not have it by then, your pension payments pause until you send it.
      </Alert>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-24">
        <form
          noValidate
          className="flex flex-col gap-24"
          onSubmit={(e) => {
            e.preventDefault();
            const next = { photo: photo ? undefined : "Take a photo of your face", agreed: agreed ? undefined : "Confirm that the photo is of you" };
            setErrors(next);
            if (!next.photo && !next.agreed) setSent(true);
          }}
        >
          <PhotoCapture
            label="A photo of your face"
            hint="Face the camera in good light, without glasses or a hat."
            frame="face"
            facing="user"
            required
            value={photo}
            onPhotoChange={(f) => {
              setPhoto(f);
              setErrors((e) => ({ ...e, photo: undefined }));
            }}
            error={errors.photo}
          />
          <Checkbox
            label="I am Niyonsaba Jean Paul, RSSB number 10233419K, and this photo is of me"
            required
            checked={agreed}
            onCheckedChange={(c) => {
              setAgreed(c);
              setErrors((e) => ({ ...e, agreed: undefined }));
            }}
            error={errors.agreed}
          />
          <ActionFooter>
            <Button type="submit">Send life certificate</Button>
          </ActionFooter>
        </form>
        <Card className="w-sidenav-width">
          <CardHeader>
            <CardTitle as="h3">Cannot take a photo?</CardTitle>
            <CardDescription>Come to any RSSB branch with your National ID. It takes 15 minutes.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
              <a href="#book-visit">Book a branch visit</a>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
