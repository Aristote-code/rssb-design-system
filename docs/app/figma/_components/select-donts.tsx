/**
 * The live Don'ts of Select's Figma page, drawn with the real components so designers see the
 * mistake itself. Each is the bad example of the same title in specs/select.md. The hand-made
 * select, the other library's props and the read-only Select cannot be drawn with RSSB props, so
 * those three show their code only.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Select, SelectItem } from "@/registry/ui/select";

/* Two options and no placeholder: the first is chosen for the person. */
function TwoOptions() {
  return (
    <Select label="Select your sex" required tabIndex={-1} className="w-full">
      <SelectItem value="female">Female</SelectItem>
      <SelectItem value="male">Male</SelectItem>
    </Select>
  );
}

function PreSelected() {
  return (
    <Select label="Relationship" required defaultValue="spouse" error="Invalid selection" tabIndex={-1} className="w-full">
      <SelectItem value="spouse">Spouse</SelectItem>
      <SelectItem value="child">Child</SelectItem>
      <SelectItem value="adopted-child">Adopted child</SelectItem>
      <SelectItem value="stepchild">Stepchild</SelectItem>
      <SelectItem value="grandchild">Grandchild</SelectItem>
      <SelectItem value="parent">Parent</SelectItem>
      <SelectItem value="sibling">Brother or sister</SelectItem>
      <SelectItem value="child-in-care">Child in your legal care</SelectItem>
    </Select>
  );
}

/* The closed menu button: a menu of actions used to pick a month. */
function MenuAsPicker() {
  return (
    <Button variant="outline" trailingIcon="chevron-down" tabIndex={-1}>
      Month
    </Button>
  );
}

/** Keyed by the ### title of the bad example in specs/select.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "Two options in a select, with an instruction as the label": <TwoOptions />,
    "A pre-selected answer and a generic error": <PreSelected />,
    "A dropdown menu as a form value picker": <MenuAsPicker />,
  };
}
