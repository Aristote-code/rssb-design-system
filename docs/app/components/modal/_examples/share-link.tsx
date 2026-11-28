"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { Select, SelectItem } from "@/registry/ui/select";

const LINK = "https://rssb.rw/s/7KQ2-M9XD";

export function ShareStatement() {
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(LINK);
    } catch {
      // Clipboard blocked: the read-only field can still be selected and copied by hand.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal onOpenChange={() => setCopied(false)}>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="link">
          Share statement
        </Button>
      </ModalTrigger>
      <ModalContent size="md">
        <ModalHeader icon="link">
          <ModalTitle>Share your contribution statement</ModalTitle>
          <ModalDescription>A bank or an embassy can open the statement with this link, without signing in.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-24">
            <div className="flex items-end gap-8">
              <Input label="Link" readOnly value={LINK} hideNecessity className="min-w-0 flex-1" onFocus={(e) => e.currentTarget.select()} />
              <Button variant="outline" leadingIcon={copied ? "tick-circle" : "copy"} onClick={copy} aria-label={copied ? "Link copied" : "Copy link"}>
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <span role="status" className="sr-only">
              {copied ? "Link copied" : ""}
            </span>
            <Select label="Link expires" defaultValue="7" hideNecessity>
              <SelectItem value="1">After 1 day</SelectItem>
              <SelectItem value="7">After 7 days</SelectItem>
              <SelectItem value="30">After 30 days</SelectItem>
            </Select>
            <RadioGroup legend="Who can open it" defaultValue="code" hideNecessity>
              <Radio value="code" label="People with the access code" description="We send the 6-digit code to you by SMS; give it to them with the link" />
              <Radio value="anyone" label="Anyone with the link" />
            </RadioGroup>
          </div>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Turn off link</Button>
          </ModalClose>
          <ModalClose>
            <Button>Done</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
