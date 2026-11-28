"use client";

import * as React from "react";
import { ButtonGroup, ButtonGroupItem, type ButtonGroupSize } from "@/registry/ui/button-group";
import { Icon } from "@/registry/ui/icon";

/** Test fixture (not in the nav, not indexed): every size, icon-only, toggles, disabled and long French labels, one per [data-case] cell, for tests/button-group.test.mjs. */
export default function ButtonGroupFixtures() {
  const [pressed, setPressed] = React.useState(false);
  const [clicks, setClicks] = React.useState(0);
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Button group fixtures</h1>
      {(["sm", "md", "lg"] as ButtonGroupSize[]).map((s) => (
        <div key={s} data-case={`size-${s}`}>
          <ButtonGroup size={s} aria-label={`Statement ${s}`}>
            <ButtonGroupItem leadingIcon="eye">View</ButtonGroupItem>
            <ButtonGroupItem leadingIcon="printer">Print</ButtonGroupItem>
            <ButtonGroupItem leadingIcon="document-download">Download</ButtonGroupItem>
          </ButtonGroup>
        </div>
      ))}
      {(["sm", "md", "lg"] as ButtonGroupSize[]).map((s) => (
        <div key={s} data-case={`icon-${s}`}>
          <ButtonGroup size={s} aria-label={`Zoom ${s}`}>
            <ButtonGroupItem iconOnly aria-label="Zoom out">
              <Icon name="minus" />
            </ButtonGroupItem>
            <ButtonGroupItem iconOnly aria-label="Zoom in">
              <Icon name="add" />
            </ButtonGroupItem>
          </ButtonGroup>
        </div>
      ))}
      <div data-case="toggle">
        <ButtonGroup aria-label="Filters">
          <ButtonGroupItem leadingIcon="clock" pressed={pressed} onClick={() => setPressed(!pressed)}>
            Open now
          </ButtonGroupItem>
          <ButtonGroupItem leadingIcon="hospital" pressed>
            Pharmacy
          </ButtonGroupItem>
        </ButtonGroup>
      </div>
      <div data-case="action">
        <ButtonGroup aria-label="Actions">
          <ButtonGroupItem onClick={() => setClicks(clicks + 1)}>Count</ButtonGroupItem>
          <ButtonGroupItem disabled>Disabled</ButtonGroupItem>
          <ButtonGroupItem>Last</ButtonGroupItem>
        </ButtonGroup>
        <output data-testid="clicks">{clicks}</output>
      </div>
      <div data-case="fr" lang="fr" className="max-w-full">
        <ButtonGroup aria-label="Actions sur la demande">
          <ButtonGroupItem leadingIcon="folder">Archiver</ButtonGroupItem>
          <ButtonGroupItem leadingIcon="edit">Modifier</ButtonGroupItem>
          <ButtonGroupItem leadingIcon="trash">Supprimer</ButtonGroupItem>
        </ButtonGroup>
      </div>
    </main>
  );
}
