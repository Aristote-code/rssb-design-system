"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/registry/ui/master-detail";

const messages = [
  { id: "m1", from: "RSSB Medical", subject: "Your claim CLM-2026-0142 is approved", date: "26 Nov", body: "We approved your claim for 86,500 RWF. King Faisal Hospital will not ask you to pay for this stay." },
  { id: "m2", from: "RSSB Pensions", subject: "Your 2025 statement is ready", date: "12 Nov", body: "Your yearly contribution statement for 2025 is ready to download from Statements." },
  { id: "m3", from: "Umucyo Builders Ltd", subject: "Contributions paid for October", date: "3 Nov", body: "Your employer paid your pension and medical contributions for October 2026." },
];

/* Member: messages from RSSB and the employer. */
export function MemberMessages() {
  const [value, setValue] = React.useState<string | null>("m1");
  const m = messages.find((x) => x.id === value);
  return (
    <MasterDetail
      value={value}
      onValueChange={setValue}
      list={
        <MasterDetailList aria-label="Messages">
          {messages.map((x) => (
            <MasterDetailItem key={x.id} value={x.id} title={x.subject} description={x.from} meta={x.date} />
          ))}
        </MasterDetailList>
      }
      detailTitle={m?.subject}
      detailDescription={m ? `${m.from}, ${m.date}` : undefined}
      detail={m && <p className="m-0 text-content-regular text-primary">{m.body}</p>}
      detailActions={m && <Button variant="outline" leadingIcon="trash">Delete</Button>}
    />
  );
}
