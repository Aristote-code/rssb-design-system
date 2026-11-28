"use client";

import * as React from "react";
import { Announcement } from "@/registry/ui/announcement";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";
import { ClaimFiltersDemo, StatementPdfDemo } from "./demos";

export function WhatsNewFromMenu() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <UserChip name="Uwase Mutoni" role="Member">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="notification" onSelect={() => setOpen(true)}>
          What&apos;s new
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
      <Announcement
        open={open}
        onOpenChange={setOpen}
        release="2026-12"
        steps={[
          {
            id: "claim-filters",
            title: "Filter claims by status",
            description: "Find approved, pending or rejected claims in one tap, above your claims list.",
            media: <ClaimFiltersDemo />,
          },
          {
            id: "statement-pdf",
            title: "Download statements as PDF",
            description: "Keep a copy of any month's contribution statement for your records or your bank.",
            media: <StatementPdfDemo />,
          },
        ]}
      />
    </>
  );
}
