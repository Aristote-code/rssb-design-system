"use client";

import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";

function saveNumber() {
  // Stands in for your API call.
  return new Promise<void>((resolve) => setTimeout(resolve, 1200));
}

export function MobileMoneyNumber() {
  const [number, setNumber] = React.useState("078 812 3456");
  return (
    <EditableCard
      title="Mobile money for refunds"
      description="We send refunds of overpaid contributions to this number"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="MTN Mobile Money number">{number}</DescriptionItem>
        </DescriptionList>
      }
      onSave={async (data) => {
        await saveNumber();
        setNumber(String(data.get("momo")));
      }}
    >
      <Input label="MTN Mobile Money number" type="tel" name="momo" autoComplete="tel" defaultValue={number} required />
    </EditableCard>
  );
}
