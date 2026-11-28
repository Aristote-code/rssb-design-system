"use client";

import * as React from "react";
import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

/* Pension forecast: show or hide the lines on a chart; each item is a toggle. */
export function ChartLines() {
  const [lines, setLines] = React.useState({ paid: true, employer: true, forecast: false });
  return (
    <ButtonGroup size="sm" aria-label="Lines on the chart">
      <ButtonGroupItem pressed={lines.paid} onClick={() => setLines({ ...lines, paid: !lines.paid })}>
        You
      </ButtonGroupItem>
      <ButtonGroupItem pressed={lines.employer} onClick={() => setLines({ ...lines, employer: !lines.employer })}>
        Employer
      </ButtonGroupItem>
      <ButtonGroupItem pressed={lines.forecast} onClick={() => setLines({ ...lines, forecast: !lines.forecast })}>
        Forecast
      </ButtonGroupItem>
    </ButtonGroup>
  );
}
