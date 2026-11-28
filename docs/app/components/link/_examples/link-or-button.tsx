"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Link } from "@/registry/ui/link";

export function LinkOrButton() {
  const [sent, setSent] = React.useState(false);
  return (
    <div className="grid max-w-measure-narrow gap-12 text-caption-regular text-secondary">
      <p>
        We sent a 6-digit code to 078 *** **45.{" "}
        <Button variant="link" size="sm" onClick={() => setSent(true)}>
          Resend code
        </Button>
      </p>
      <p role="status">{sent ? "A new code is on its way." : ""}</p>
      <p>
        Wrong number? <Link href="#change-phone">Change your phone number</Link>
      </p>
    </div>
  );
}
