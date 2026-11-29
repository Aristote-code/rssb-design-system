import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AddEmployee } from "./_examples/add-employee";
import { Errors } from "./_examples/errors";
import { NationalIdField } from "./_examples/hero";
import { Kinds } from "./_examples/kinds";
import { PasteCleanup } from "./_examples/paste";
import { SizeLarge } from "./_examples/size-lg";
import { NationalIdRw } from "./_examples/translated";
import { EmployerNumberFr } from "./_examples/translated-fr";

export const metadata: Metadata = { title: "ID number input" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "id-number-input", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").trimEnd();
}

const usageCode = `"use client";
import * as React from "react";
import { IdNumberInput, checkIdNumber } from "@/components/ui/id-number-input";

export function NationalId() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string>();
  // On submit: setError(checkIdNumber("national-id", value))
  return <IdNumberInput required name="nationalId" value={value} onValueChange={(_clean, shown) => setValue(shown)} error={error} />;
}`;

export default function IdNumberInputPage() {
  const examples: ComponentExample[] = [
    {
      id: "kinds",
      title: "Kinds",
      notes: [
        <><Code>kind</Code> sets the label, the hint, the keyboard and the groups: <Code>national-id</Code> (16 digits, 1 4 1 7 1 2), <Code>rssb-number</Code> (8 numbers and a letter), <Code>employer-number</Code> (4 4), or <Code>national-id-or-rssb</Code>, told apart by the letter.</>,
      ],
      code: source("kinds"),
      render: (
        <ExampleWidth id="kinds" width="field">
          <Kinds />
        </ExampleWidth>
      ),
    },
    {
      id: "errors",
      title: "Errors",
      notes: [<><Code>checkIdNumber(kind, value)</Code> on submit: nothing entered, wrong characters, or the wrong length with what was entered.</>],
      code: source("errors"),
      render: (
        <ExampleWidth id="errors" width="field">
          <Errors />
        </ExampleWidth>
      ),
    },
    {
      id: "paste",
      title: "Pasted numbers are cleaned",
      notes: ["Spaces, dashes, dots and slashes go, letters turn capital, the groups show; the clean number is what is sent."],
      code: source("paste"),
      render: (
        <ExampleWidth id="paste" width="field">
          <PasteCleanup />
        </ExampleWidth>
      ),
    },
    {
      id: "size-lg",
      title: "Large",
      notes: [<><Code>size=&quot;lg&quot;</Code> on a phone form.</>],
      code: source("size-lg"),
      render: (
        <ExampleWidth id="size-lg" width="field">
          <SizeLarge />
        </ExampleWidth>
      ),
    },
    {
      id: "add-employee",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Employer: add an employee",
      notes: ["Both numbers checked on submit, each error beside its field and in the ErrorSummary."],
      code: source("add-employee"),
      render: (
        <ExampleWidth id="add-employee" width="form">
          <AddEmployee />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [<><Code>text</Code> gives the label, hint and errors from the translation files.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="field">
          <NationalIdRw />
        </ExampleWidth>
      ),
    },
    {
      id: "translated-fr",
      title: "French",
      code: source("translated-fr"),
      render: (
        <ExampleWidth id="translated-fr" width="field">
          <EmployerNumberFr />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="id-number-input"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="field">
            <NationalIdField />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/register/national-id.tsx",
        code: usageCode,
        intro: "Use an ID number input for a National ID, an RSSB number or an employer number. It never blocks typing, cleans what is pasted, shows the number in the groups printed on the card, and sends the clean number.",
        guidance: [
          "Check the number on submit with checkIdNumber and show the message it returns as the error.",
          "Any other reference (a claim number, an invoice) is an Input.",
          "To find one record by its number, use Lookup with idKind.",
          "Never a placeholder for the format: the hint says it, with an example.",
        ],
      }}
      examples={examples}
    />
  );
}
