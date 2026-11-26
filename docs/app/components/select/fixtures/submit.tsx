"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Select, SelectItem } from "@/registry/ui/select";

/**
 * Test fixture: a native form (browser validation on, no noValidate) with a required Select on its
 * placeholder, an optional one on its placeholder and a filled one. The test reads validity and the
 * submitted FormData, and resets the form.
 */
export function SubmitFixture() {
  const [sent, setSent] = React.useState<string>("");
  const [controlled, setControlled] = React.useState("");
  return (
    <form
      id="fx-form"
      className="grid gap-16 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(JSON.stringify([...new FormData(event.currentTarget).entries()]));
      }}
    >
      <Select id="fx-form-required" label="Relationship to you" required placeholder="Select a relationship" name="relationship">
        <SelectItem value="spouse">Spouse</SelectItem>
        <SelectItem value="child">Child</SelectItem>
        <SelectItem value="adopted-child">Adopted child</SelectItem>
        <SelectItem value="stepchild">Stepchild</SelectItem>
        <SelectItem value="child-in-care">Child in your legal care</SelectItem>
        <SelectItem value="grandchild">Grandchild</SelectItem>
        <SelectItem value="parent">Parent</SelectItem>
        <SelectItem value="sibling">Brother or sister</SelectItem>
      </Select>
      <Select id="fx-form-optional" label="Highest level of education" placeholder="Select a level" name="education">
        <SelectItem value="none">No formal education</SelectItem>
        <SelectItem value="primary">Primary school</SelectItem>
        <SelectItem value="lower-secondary">Lower secondary school</SelectItem>
        <SelectItem value="upper-secondary">Upper secondary school</SelectItem>
        <SelectItem value="tvet">Technical or vocational certificate</SelectItem>
        <SelectItem value="diploma">Diploma</SelectItem>
        <SelectItem value="bachelor">Bachelor's degree</SelectItem>
        <SelectItem value="master">Master's degree</SelectItem>
      </Select>
      <Select id="fx-form-filled" label="Year" required placeholder="Select a year" name="year" defaultValue="2025">
        {["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019"].map((y) => (
          <SelectItem key={y} value={y}>
            {y}
          </SelectItem>
        ))}
      </Select>
      <Select
        id="fx-form-controlled"
        label="Month"
        required
        placeholder="Select a month"
        name="month"
        value={controlled}
        onChange={(event) => setControlled(event.target.value)}
      >
        {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m, i) => (
          <SelectItem key={m} value={String(i + 1)}>
            {m}
          </SelectItem>
        ))}
      </Select>
      <div className="flex flex-wrap items-center gap-8">
        <Button type="submit" id="fx-form-submit">
          Add dependant
        </Button>
        <Button type="reset" variant="outline" id="fx-form-reset">
          Clear form
        </Button>
        <output id="fx-form-sent" className="text-caption-regular text-secondary">
          {sent}
        </output>
      </div>
    </form>
  );
}
