"use client";

import * as React from "react";
import { SmsPreview } from "@/registry/ui/sms-preview";
import { Textarea } from "@/registry/ui/textarea";
import { SMS } from "./messages";

/* Write a message and watch the phones and the count. */
export function WriteSms() {
  const [text, setText] = React.useState<string>(SMS.applicationReceived);
  return (
    <div className="flex flex-col gap-24">
      <Textarea label="Message" hint="Start with RSSB. One job per message." rows={3} maxRows={8} hideNecessity value={text} onChange={(e) => setText(e.target.value)} />
      <SmsPreview messages={[text || " "]} />
    </div>
  );
}
