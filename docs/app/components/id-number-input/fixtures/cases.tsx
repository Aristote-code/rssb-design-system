"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { IdNumberInput, checkIdNumber } from "@/registry/ui/id-number-input";

export function IdNumberCases() {
  const [clean, setClean] = React.useState("");
  const [error, setError] = React.useState<string>();
  return (
    <>
      <form
        data-case="form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const v = String(data.get("nid") ?? "");
          setError(checkIdNumber("national-id", v));
          e.currentTarget.dataset.sent = v;
        }}
        className="flex flex-col gap-8"
      >
        <IdNumberInput required name="nid" onValueChange={(c) => setClean(c)} error={error} />
        <output data-part="clean">{clean}</output>
        <Button type="submit">Send</Button>
      </form>
      <div data-case="rssb">
        <IdNumberInput kind="rssb-number" required />
      </div>
      <div data-case="employer">
        <IdNumberInput kind="employer-number" required defaultValue="1002-3456" />
      </div>
      <div data-case="either">
        <IdNumberInput kind="national-id-or-rssb" required />
      </div>
      <div data-case="sizes" className="flex flex-col gap-8">
        <IdNumberInput size="sm" label="Small" required />
        <IdNumberInput size="lg" label="Large" required />
      </div>
      <div data-case="rw" lang="rw">
        <IdNumberInput required text={{ label: { "national-id": "Nimero y'indangamuntu" } }} />
      </div>
    </>
  );
}
