"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { IdNumberInput, checkIdNumber } from "@/registry/ui/id-number-input";
import { Input } from "@/registry/ui/input";

export function AddEmployee() {
  const [nid, setNid] = React.useState("");
  const [rssb, setRssb] = React.useState("");
  const [errors, setErrors] = React.useState<{ nid?: string; rssb?: string }>({});
  const list = [errors.nid && { target: "employee-nid", message: errors.nid }, errors.rssb && { target: "employee-rssb", message: errors.rssb }].filter(Boolean) as { target: string; message: string }[];
  return (
    <form
      noValidate
      className="flex flex-col gap-16"
      onSubmit={(e) => {
        e.preventDefault();
        setErrors({ nid: checkIdNumber("national-id", nid), rssb: rssb ? checkIdNumber("rssb-number", rssb) : undefined });
      }}
    >
      {list.length ? <ErrorSummary errors={list} /> : null}
      <Input label="Full name" required defaultValue="Nshimiyimana Eric" />
      <IdNumberInput id="employee-nid" label="Employee's National ID number" required value={nid} onValueChange={(_c, s) => setNid(s)} error={errors.nid} />
      <IdNumberInput id="employee-rssb" kind="rssb-number" label="Employee's RSSB number" hint="If they have worked before. 8 numbers and a letter" value={rssb} onValueChange={(_c, s) => setRssb(s)} error={errors.rssb} />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Add employee</Button>
      </div>
    </form>
  );
}
