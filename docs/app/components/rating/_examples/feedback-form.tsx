"use client";
import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Rating } from "@/registry/ui/rating";
import { Textarea } from "@/registry/ui/textarea";

const words = ["Very poor", "Poor", "Okay", "Good", "Excellent"];

/* Member: rate a visit. The error shows on submit, never by disabling the button. */
export function FeedbackForm() {
  const [value, setValue] = React.useState(0);
  const [tried, setTried] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  return (
    <form
      className="flex flex-col gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (value > 0) setSent(true);
      }}
      noValidate
    >
      <Rating label="How was the service at Kibagabaga Hospital?" size="lg" text={{ stars: words }} value={value} onValueChange={setValue} error={tried && value === 0 ? "Choose a rating from 1 to 5 stars" : undefined} required />
      <Textarea label="What could the facility do better?" rows={3} />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Send feedback</Button>
        <p role="status" className="m-0 text-caption-regular text-muted">
          {sent ? "Thank you. Your feedback was sent." : ""}
        </p>
      </div>
    </form>
  );
}
