"use client";

import * as React from "react";
import { Avatar } from "@/registry/ui/avatar";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { DatePicker } from "@/registry/ui/date-picker";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerSection, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import { Select, SelectItem } from "@/registry/ui/select";
import { Switch } from "@/registry/ui/switch";
import { Tag, TagGroup } from "@/registry/ui/tag";

/* A fixed "today" so the example renders the same on the server and in the browser. */
const TODAY = new Date(2026, 10, 28);
const PRESETS = [
  { id: "month", label: "Last month", months: 1 },
  { id: "quarter", label: "Last 3 months", months: 3 },
  { id: "year", label: "Last 12 months", months: 12 },
] as const;
type Preset = (typeof PRESETS)[number]["id"];
const STATUSES = ["Submitted", "In review", "Approved", "Paid", "Rejected"];
const OFFICERS = [
  { name: "Niyonzima Patrick", open: 12 },
  { name: "Mukeshimana Grace", open: 9 },
  { name: "Habimana Jean", open: 4 },
  { name: "Uwera Solange", open: 7 },
  { name: "Nshimiyimana Eric", open: 3 },
];
const PROVINCES = ["Kigali City", "Northern", "Southern", "Eastern", "Western"];

type Filters = { closed: boolean; preset: Preset | null; from: Date | null; to: Date | null; statuses: string[]; officers: string[]; province: string };
const START: Filters = { closed: false, preset: "quarter", from: monthsBack(3), to: TODAY, statuses: ["In review", "Approved"], officers: [], province: "" };
const EMPTY: Filters = { closed: false, preset: null, from: null, to: null, statuses: [], officers: [], province: "" };

function monthsBack(n: number) {
  return new Date(TODAY.getFullYear(), TODAY.getMonth() - n, TODAY.getDate());
}
/* One count per choice: the switch, the dates, each status, each officer, the province. */
function count(f: Filters) {
  return Number(f.closed) + Number(Boolean(f.from || f.to)) + f.statuses.length + f.officers.length + Number(Boolean(f.province));
}

export function ClaimFilters() {
  const [open, setOpen] = React.useState(false);
  const [applied, setApplied] = React.useState<Filters>(START);
  const [draft, setDraft] = React.useState<Filters>(START);
  const [allOfficers, setAllOfficers] = React.useState(false);
  const set = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));
  const toggle = (list: string[], item: string, on: boolean) => (on ? [...list, item] : list.filter((x) => x !== item));
  const n = count(draft);

  return (
    <div className="flex flex-col items-center gap-12">
      <Drawer
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setDraft(applied);
        }}
      >
        <DrawerTrigger>
          <Button variant="outline" leadingIcon="filter">
            {count(applied) ? `Filters (${count(applied)})` : "Filters"}
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader icon="filter">
            <DrawerTitle>Filter claims</DrawerTitle>
            <DrawerDescription>Choose which claims the list shows.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <div className="flex flex-col gap-32">
              <Switch label="Show closed claims" labelPosition="start" checked={draft.closed} onCheckedChange={(closed) => set({ closed })} />

              <DrawerSection title="Submitted">
                <TagGroup label="Submitted in">
                  {PRESETS.map((p) => (
                    <Tag
                      key={p.id}
                      selected={draft.preset === p.id}
                      onSelectedChange={(on) => set(on ? { preset: p.id, from: monthsBack(p.months), to: TODAY } : { preset: null, from: null, to: null })}
                    >
                      {p.label}
                    </Tag>
                  ))}
                </TagGroup>
                <div className="flex flex-col gap-16">
                  <DatePicker label="From" hideNecessity value={draft.from} max={draft.to ?? TODAY} onChange={(from) => set({ from, preset: null })} />
                  <DatePicker label="To" hideNecessity value={draft.to} min={draft.from ?? undefined} max={TODAY} onChange={(to) => set({ to, preset: null })} />
                </div>
              </DrawerSection>

              <DrawerSection title="Status">
                <TagGroup label="Status">
                  {STATUSES.map((s) => (
                    <Tag key={s} selected={draft.statuses.includes(s)} onSelectedChange={(on) => set({ statuses: toggle(draft.statuses, s, on) })}>
                      {s}
                    </Tag>
                  ))}
                </TagGroup>
              </DrawerSection>

              <DrawerSection
                title="Officer"
                action={
                  <Button variant="link" size="sm" aria-expanded={allOfficers} onClick={() => setAllOfficers((v) => !v)}>
                    {allOfficers ? "Show fewer" : "View all"}
                  </Button>
                }
              >
                <div className="flex flex-col gap-12">
                  {(allOfficers ? OFFICERS : OFFICERS.slice(0, 3)).map((o) => (
                    <Checkbox
                      key={o.name}
                      label={
                        <span className="flex items-center gap-12">
                          <Avatar size="sm" name={o.name} decorative />
                          <span className="flex min-w-0 flex-col">
                            <span>{o.name}</span>
                            <span className="text-caption-regular text-secondary">{o.open} open claims</span>
                          </span>
                        </span>
                      }
                      checked={draft.officers.includes(o.name)}
                      onCheckedChange={(on) => set({ officers: toggle(draft.officers, o.name, on) })}
                    />
                  ))}
                </div>
              </DrawerSection>

              <DrawerSection title="Location">
                <Select label="Province" hideNecessity placeholder="All provinces" value={draft.province} onValueChange={(province) => set({ province })}>
                  {PROVINCES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </Select>
              </DrawerSection>
            </div>
          </DrawerBody>
          <DrawerFooter layout="fill">
            <Button variant="outline" onClick={() => setDraft(EMPTY)}>
              Clear all
            </Button>
            <Button
              onClick={() => {
                setApplied(draft);
                setOpen(false);
              }}
            >
              {n ? `Apply (${n})` : "Apply"}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {count(applied) ? `${count(applied)} filters on the claims list` : "Showing every claim"}
      </p>
    </div>
  );
}
