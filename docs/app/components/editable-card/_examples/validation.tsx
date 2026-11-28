"use client";

import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";

/* Check the values in onSave and return false to stay in edit mode, with the error under its field. */
export function BankAccount() {
  const [account, setAccount] = React.useState({ bank: "Bank of Kigali", number: "00040-0698745-21" });
  const [error, setError] = React.useState("");
  const field = React.useRef<HTMLInputElement>(null);
  return (
    <EditableCard
      title="Bank account"
      description="We pay your pension into this account on the 25th of each month"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Bank">{account.bank}</DescriptionItem>
          <DescriptionItem label="Account number" copyable>
            {account.number}
          </DescriptionItem>
        </DescriptionList>
      }
      onEditingChange={() => setError("")}
      onSave={(data) => {
        const number = String(data.get("number")).trim();
        if (number.replace(/\D/g, "").length < 10) {
          setError("Enter the full account number, at least 10 digits");
          field.current?.focus();
          return false;
        }
        setAccount({ bank: String(data.get("bank")), number });
      }}
    >
      <Input label="Bank" name="bank" defaultValue={account.bank} required />
      <Input
        ref={field}
        label="Account number"
        hint="On your bank card or statement"
        name="number"
        inputMode="numeric"
        spellCheck={false}
        defaultValue={account.number}
        error={error}
        onChange={() => setError("")}
        required
      />
    </EditableCard>
  );
}
