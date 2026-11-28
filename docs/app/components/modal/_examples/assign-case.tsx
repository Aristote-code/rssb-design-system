"use client";

import * as React from "react";
import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { SearchField } from "@/registry/ui/search-field";

const OFFICERS = [
  { id: "mugisha", name: "Mugisha Patrick", role: "OH processing officer", cases: 4 },
  { id: "uwimana", name: "Uwimana Claudine", role: "OH processing officer", cases: 9 },
  { id: "habimana", name: "Habimana Jean", role: "Medical adviser", cases: 14 },
  { id: "ingabire", name: "Ingabire Aline", role: "OH processing officer", cases: 2 },
  { id: "nkurunziza", name: "Nkurunziza Eric", role: "Senior officer", cases: 7 },
];

// The workload in words and a tone: officers with fewer open cases are easier to pick.
const load = (n: number) => (n >= 12 ? { variant: "error" as const, text: `${n} open cases` } : n >= 8 ? { variant: "warning" as const, text: `${n} open cases` } : { variant: "success" as const, text: `${n} open cases` });

export function AssignCase() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [officer, setOfficer] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [assigned, setAssigned] = React.useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const shown = OFFICERS.filter((o) => !q || o.name.toLowerCase().includes(q) || o.role.toLowerCase().includes(q));

  const reset = (next: boolean) => {
    setOpen(next);
    setQuery("");
    setOfficer("");
    setError(undefined);
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={reset}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="user-tick">
            Assign case
          </Button>
        </ModalTrigger>
        <ModalContent size="md">
          <form
            noValidate
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              if (!officer) return setError("Select the officer to assign the case to");
              setAssigned(OFFICERS.find((o) => o.id === officer)?.name ?? null);
              reset(false);
            }}
          >
            <ModalHeader icon="user-tick">
              <ModalTitle>Assign case OH-2026-0187</ModalTitle>
              <ModalDescription>The officer gets the case in their queue and an email.</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-16">
                <SearchField label="Search officers" landmark={false} placeholder="Search by name or role" value={query} onValueChange={setQuery} />
                {shown.length ? (
                  <RadioGroup
                    legend="Officer"
                    hideNecessity
                    required
                    value={officer}
                    onValueChange={(v) => {
                      setOfficer(v);
                      setError(undefined);
                    }}
                    error={error}
                  >
                    {shown.map((o) => {
                      const l = load(o.cases);
                      return (
                        <CardSelectable key={o.id}>
                          <Radio
                            value={o.id}
                            label={
                              <span className="flex min-w-0 items-start gap-12 sm:items-center">
                                <Avatar size="sm" name={o.name} decorative />
                                {/* On a phone the workload goes under the role; from 640 it sits at the end. */}
                                <span className="flex min-w-0 flex-1 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-12">
                                  <span className="flex min-w-0 flex-col">
                                    <span>{o.name}</span>
                                    <span className="text-caption-regular text-secondary">{o.role}</span>
                                  </span>
                                  <Badge variant={l.variant} size="sm">
                                    {l.text}
                                  </Badge>
                                </span>
                              </span>
                            }
                          />
                        </CardSelectable>
                      );
                    })}
                  </RadioGroup>
                ) : (
                  <p role="status" className="m-0 py-16 text-center text-caption-regular text-secondary">
                    No officer matches &ldquo;{query}&rdquo;. Check the spelling or search by role.
                  </p>
                )}
              </div>
            </ModalBody>
            <ModalFooter>
              <ModalClose>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </ModalClose>
              <Button type="submit">Assign case</Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {assigned ? `Case OH-2026-0187 assigned to ${assigned}.` : ""}
      </p>
    </div>
  );
}
