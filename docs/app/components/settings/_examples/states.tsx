"use client";

import { NoBankAccountIllustration } from "@/registry/illustrations";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Input } from "@/registry/ui/input";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";
import { Switch, SwitchGroup } from "@/registry/ui/switch";

/* Loading: the shape of the rows, never empty fields that fill in later. */
export function SettingsLoading() {
  return (
    <SkeletonGroup label="Loading your settings" className="flex flex-col gap-16">
      <Skeleton textStyle="feature-bold" className="w-1/3" />
      <Skeleton lines={3} />
    </SkeletonGroup>
  );
}

/* Saving a switch: it moves at once and shows loading while the change is saved. */
export function SettingsSaving() {
  return (
    <SwitchGroup legend="Messages by SMS" hint="Changes are saved as you make them.">
      <Switch label="Reminder before each contribution is due" checked loading />
    </SwitchGroup>
  );
}

/* Not saved: the fields keep what was typed; say what failed and what to do. */
export function SettingsSaveFailed() {
  return (
    <form className="flex flex-col gap-24" onSubmit={(e) => e.preventDefault()}>
      <Alert variant="error" title="Your changes were not saved" live="assertive">
        Check your connection and press Save changes again. What you typed is kept.
      </Alert>
      <Input required type="tel" label="Phone number" defaultValue="0788 123 457" />
      <ActionFooter>
        <Button type="button" variant="outline">Cancel</Button>
        <Button type="submit">Save changes</Button>
      </ActionFooter>
    </form>
  );
}

/* Not theirs to change: disabled, with who can change it in the description. */
export function SettingsNoAccess() {
  return (
    <SwitchGroup legend="Company payments">
      <Switch label="Pay contributions by direct debit" description="Only Uwase Mutoni, your administrator, can change this." checked disabled />
    </SwitchGroup>
  );
}

/* A list setting with nothing yet: say what it is for and how to add the first one. */
export function SettingsEmpty() {
  return (
    <EmptyState
      size="sm"
      titleAs="h4"
      media={<NoBankAccountIllustration />}
      title="No bank account yet"
      description="Add the account your pension should be paid into."
      actions={<Button variant="secondary" leadingIcon="add">Add bank account</Button>}
    />
  );
}
