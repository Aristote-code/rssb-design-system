"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";

export function ShareWithHospital() {
  const [consent, setConsent] = React.useState(false);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!consent) {
          setError("Agree to share your records, or choose Cancel to go back");
          setStatus("");
          return;
        }
        setStatus("King Faisal Hospital can now see your medical scheme records for 30 days.");
      }}
      className="grid gap-24 rounded-lg border border-default bg-surface p-24"
    >
      <div className="grid gap-8">
        <h3 className="m-0 text-content-bold text-primary">Share your records with King Faisal Hospital</h3>
        <p className="m-0 text-caption-regular text-secondary">
          The hospital will see your medical scheme membership, your dependants and the treatments we paid for in the last 2 years. You can
          stop sharing at any time in Settings.
        </p>
      </div>
      <Checkbox
        name="shareRecords"
        label="I agree to share my medical scheme records with King Faisal Hospital for 30 days"
        required
        checked={consent}
        error={error}
        onCheckedChange={(next) => {
          setConsent(next);
          if (next) setError("");
        }}
      />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Share records</Button>
        <Button type="button" variant="outline">
          Cancel
        </Button>
      </div>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {status}
      </p>
    </form>
  );
}
