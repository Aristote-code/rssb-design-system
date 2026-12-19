"use client";

import * as React from "react";
import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DatePicker } from "@/registry/ui/date-picker";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerDetail,
  DrawerDetails,
  DrawerFooter,
  DrawerHeader,
  DrawerSection,
  DrawerTitle,
  DrawerTrigger,
  type DrawerSize,
} from "@/registry/ui/drawer";
import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";
import { Tag, TagGroup } from "@/registry/ui/tag";

function Trigger({ id, label }: { id: string; label: string }) {
  return (
    <DrawerTrigger>
      <Button variant="outline" data-testid={id}>
        {label}
      </Button>
    </DrawerTrigger>
  );
}

function Footer() {
  return (
    <DrawerFooter>
      <DrawerClose>
        <Button variant="outline" data-testid="safe">
          Close
        </Button>
      </DrawerClose>
      <Button data-testid="confirm">Edit details</Button>
    </DrawerFooter>
  );
}

export function DrawerCases() {
  const [busy, setBusy] = React.useState(false);
  const [controlled, setControlled] = React.useState(false);
  const [log, setLog] = React.useState("");
  return (
    <div className="flex flex-col items-start gap-16">
      <p data-testid="log" className="m-0 text-caption-regular text-secondary">
        {log}
      </p>

      <div data-case="default">
        <Drawer>
          <Trigger id="default" label="Open default" />
          <DrawerContent>
            <DrawerHeader icon="user">
              <DrawerTitle>Mugisha Eric</DrawerTitle>
              <DrawerDescription>Member ID RSSB-1048 2291</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <p className="m-0">Kigali Heights Ltd, member since 2014.</p>
            </DrawerBody>
            <Footer />
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="no-description">
        <Drawer>
          <Trigger id="no-description" label="Open title only" />
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>How contributions are calculated</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              <p className="m-0">Your employer pays your share with theirs by the 15th of the next month.</p>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="hide-close">
        <Drawer>
          <Trigger id="hide-close" label="Open without close" />
          <DrawerContent hideClose>
            <DrawerHeader>
              <DrawerTitle>Notifications</DrawerTitle>
            </DrawerHeader>
            <DrawerBody />
            <Footer />
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="form">
        <Drawer>
          <Trigger id="form" label="Open form" />
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Add dependant</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              <Input label="Full name" required data-testid="first-field" />
            </DrawerBody>
            <Footer />
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="long">
        <Drawer>
          <Trigger id="long" label="Open long" />
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Contribution history</DrawerTitle>
            </DrawerHeader>
            <DrawerBody aria-label="Contribution history">
              <ul className="m-0 flex list-none flex-col gap-16 p-0">
                {Array.from({ length: 40 }, (_, i) => (
                  <li key={i}>Month {i + 1}: 13,500 RWF</li>
                ))}
              </ul>
            </DrawerBody>
            <Footer />
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="busy">
        <Drawer>
          <Trigger id="busy" label="Open busy" />
          <DrawerContent dismissible={!busy}>
            <DrawerHeader>
              <DrawerTitle>Contact person</DrawerTitle>
            </DrawerHeader>
            <DrawerBody />
            <DrawerFooter>
              <Button loading={busy} data-testid="start-busy" onClick={() => setBusy(true)}>
                Save contact person
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="controlled">
        <Button variant="outline" data-testid="controlled" onClick={() => setControlled(true)}>
          Open controlled
        </Button>
        <Drawer
          open={controlled}
          onOpenChange={(o) => {
            setControlled(o);
            setLog(`controlled ${o ? "open" : "closed"}`);
          }}
        >
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Habimana Jean</DrawerTitle>
            </DrawerHeader>
            <DrawerBody />
            <Footer />
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="details">
        <Drawer>
          <Trigger id="details" label="Open details" />
          <DrawerContent>
            <DrawerHeader icon="receipt-text" iconTone="warning">
              <DrawerTitle>Claim CLM-2026-0142</DrawerTitle>
              <DrawerDescription>Check the claim and decide whether to pay it.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <DrawerDetails>
                <DrawerDetail icon="user" label="Member">
                  Uwase Diane
                </DrawerDetail>
                <DrawerDetail icon="status-info" label="Status">
                  <Badge tone="warning">In review</Badge>
                </DrawerDetail>
                <DrawerDetail icon="profile-circle" label="Assigned to">
                  <Avatar size="xs" name="Niyonzima Patrick" decorative />
                  Niyonzima Patrick
                </DrawerDetail>
                <DrawerDetail icon="message-text" label="Message" block>
                  Treatment at King Faisal Hospital on 28 October after a fall at work.
                </DrawerDetail>
              </DrawerDetails>
            </DrawerBody>
            <Footer />
          </DrawerContent>
        </Drawer>
      </div>

      <div data-case="filters">
        <Drawer>
          <Trigger id="filters" label="Open filters" />
          <DrawerContent>
            <DrawerHeader icon="filter">
              <DrawerTitle>Filter claims</DrawerTitle>
              <DrawerDescription>Choose which claims the list shows.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <div className="flex flex-col gap-32">
                <DrawerSection title="Submitted" action={<Button variant="link" size="sm">View all</Button>}>
                  <DatePicker label="From" hideNecessity defaultMonth={new Date(2026, 10, 1)} />
                </DrawerSection>
                <DrawerSection title="Status">
                  <TagGroup label="Status">
                    <Tag defaultSelected>In review</Tag>
                    <Tag>Approved</Tag>
                  </TagGroup>
                </DrawerSection>
                <DrawerSection title="Location">
                  <Select label="Province" hideNecessity placeholder="All provinces">
                    <SelectItem value="kigali">Kigali City</SelectItem>
                    <SelectItem value="north">Northern</SelectItem>
                  </Select>
                </DrawerSection>
              </div>
            </DrawerBody>
            <DrawerFooter layout="fill">
              <Button variant="outline" data-testid="clear">
                Clear all
              </Button>
              <Button data-testid="apply">Apply (1)</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      {(["sm", "lg"] as DrawerSize[]).map((size) => (
        <div key={size} data-case={`size-${size}`}>
          <Drawer>
            <Trigger id={`size-${size}`} label={`Open size ${size}`} />
            <DrawerContent size={size}>
              <DrawerHeader>
                <DrawerTitle>Size {size}</DrawerTitle>
              </DrawerHeader>
              <DrawerBody />
            </DrawerContent>
          </Drawer>
        </div>
      ))}

      <div data-case="translated">
        <Drawer>
          <Trigger id="translated" label="Open Kinyarwanda" />
          <DrawerContent lang="rw" text={{ close: "Funga" }}>
            <DrawerHeader>
              <DrawerTitle>Amakuru y’umunyamuryango n’abo afasha bose</DrawerTitle>
              <DrawerDescription>Nimero y’umunyamuryango RSSB-1048 2291</DrawerDescription>
            </DrawerHeader>
            <DrawerBody />
            <DrawerFooter>
              <DrawerClose>
                <Button variant="outline">Funga</Button>
              </DrawerClose>
              <Button>Hindura amakuru y’umunyamuryango</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      <Button variant="outline" data-testid="after">
        After the drawers
      </Button>
      <div aria-hidden="true" className="h-[200vh]" />
    </div>
  );
}
