"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger, type ModalAlign, type ModalSize } from "@/registry/ui/modal";
import { Select, SelectItem } from "@/registry/ui/select";

const SIZES: ModalSize[] = ["sm", "md", "lg"];
const ALIGNS: ModalAlign[] = ["start", "center"];

function Footer({ confirm = "Remove dependant", cancel = "Keep dependant", destructive = false }: { confirm?: string; cancel?: string; destructive?: boolean }) {
  return (
    <ModalFooter>
      <ModalClose>
        <Button variant="outline" data-testid="safe">
          {cancel}
        </Button>
      </ModalClose>
      <ModalClose>
        <Button variant={destructive ? "destructive-confirm" : "primary"} data-testid="confirm">
          {confirm}
        </Button>
      </ModalClose>
    </ModalFooter>
  );
}

function Case({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div data-case={id} className="flex">
      {children}
    </div>
  );
}

function Trigger({ id, label }: { id: string; label: string }) {
  return (
    <ModalTrigger>
      <Button variant="outline" data-testid={id}>
        {label}
      </Button>
    </ModalTrigger>
  );
}

export function ModalCases() {
  const [log, setLog] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [controlled, setControlled] = React.useState(false);
  return (
    <div className="flex flex-col gap-16">
      <p data-testid="log" className="m-0 text-caption-regular text-secondary">
        {log}
      </p>

      {SIZES.flatMap((size) =>
        ALIGNS.map((align) => {
          const id = `size-${size}-${align}`;
          return (
            <Case key={id} id={id}>
              <Modal>
                <Trigger id={id} label={`Open ${size} ${align}`} />
                <ModalContent size={size} align={align}>
                  <ModalHeader icon={align === "center" ? "notification" : undefined}>
                    <ModalTitle>Turn on payment reminders?</ModalTitle>
                    <ModalDescription>We send an SMS 3 days before each contribution is due.</ModalDescription>
                  </ModalHeader>
                  <Footer cancel="Not now" confirm="Turn on reminders" />
                </ModalContent>
              </Modal>
            </Case>
          );
        }),
      )}

      <Case id="alert">
        <Modal>
          <Trigger id="alert" label="Open alertdialog" />
          <ModalContent role="alertdialog">
            <ModalHeader icon="user-remove" iconTone="error">
              <ModalTitle>Remove dependant?</ModalTitle>
              <ModalDescription>Uwase Diane will lose medical cover at the end of this month.</ModalDescription>
            </ModalHeader>
            <Footer destructive />
          </ModalContent>
        </Modal>
      </Case>

      {(["success", "warning", "error"] as const).map((result) => (
        <Case key={result} id={`result-${result}`}>
          <Modal>
            <Trigger id={`result-${result}`} label={`Open ${result} result`} />
            <ModalContent>
              <ModalHeader result={result}>
                <ModalTitle>{result === "success" ? "Payment received" : result === "warning" ? "Claim sent, one document missing" : "Payment not made"}</ModalTitle>
                <ModalDescription>{result === "error" ? "No money was taken. Check the number, or pay by bank transfer." : "We sent the details to your phone."}</ModalDescription>
              </ModalHeader>
              <ModalFooter>
                <ModalClose>
                  <Button data-testid="confirm">{result === "error" ? "Check the number" : "Done"}</Button>
                </ModalClose>
              </ModalFooter>
            </ModalContent>
          </Modal>
        </Case>
      ))}

      <Case id="result-celebrate">
        <Modal>
          <Trigger id="result-celebrate" label="Open celebrating result" />
          <ModalContent>
            <ModalHeader result="success" celebrate reference={{ label: "Application number", value: "PA2502A014" }}>
              <ModalTitle>Application sent</ModalTitle>
              <ModalDescription>We will text you when it is reviewed. Keep this number to follow your application.</ModalDescription>
            </ModalHeader>
            <ModalFooter>
              <ModalClose>
                <Button data-testid="confirm">Back to home</Button>
              </ModalClose>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Case>

      <Case id="no-description">
        <Modal>
          <Trigger id="no-description" label="Open title only" />
          <ModalContent>
            <ModalHeader>
              <ModalTitle>Sign out of RSSB?</ModalTitle>
            </ModalHeader>
            <Footer cancel="Stay signed in" confirm="Sign out" />
          </ModalContent>
        </Modal>
      </Case>

      <Case id="hide-close">
        <Modal>
          <Trigger id="hide-close" label="Open without close" />
          <ModalContent hideClose text={{ close: "Funga" }}>
            <ModalHeader>
              <ModalTitle>Your session ends in 2 minutes</ModalTitle>
            </ModalHeader>
            <Footer cancel="Sign out" confirm="Stay signed in" />
          </ModalContent>
        </Modal>
      </Case>

      <Case id="close-label">
        <Modal>
          <Trigger id="close-label" label="Open translated close" />
          <ModalContent text={{ close: "Funga" }} lang="rw">
            <ModalHeader>
              <ModalTitle>Urashaka gusohoka?</ModalTitle>
            </ModalHeader>
            <Footer cancel="Oya" confirm="Yego, sohoka" />
          </ModalContent>
        </Modal>
      </Case>

      <Case id="form">
        <Modal>
          <Trigger id="form" label="Open form" />
          <ModalContent>
            <ModalHeader>
              <ModalTitle>Change phone number</ModalTitle>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-16">
                <Input label="New phone number" type="tel" required data-testid="first-field" />
                <Select label="Network" name="network" defaultValue="mtn">
                  <SelectItem value="mtn">MTN</SelectItem>
                  <SelectItem value="airtel">Airtel</SelectItem>
                  <SelectItem value="other">Another network</SelectItem>
                </Select>
              </div>
            </ModalBody>
            <Footer cancel="Cancel" confirm="Save number" />
          </ModalContent>
        </Modal>
      </Case>

      <Case id="long">
        <Modal>
          <Trigger id="long" label="Open long" />
          <ModalContent size="md">
            <ModalHeader>
              <ModalTitle>Terms of the long-term savings scheme</ModalTitle>
            </ModalHeader>
            <ModalBody aria-label="Terms">
              <div className="flex flex-col gap-16">
                {Array.from({ length: 30 }, (_, i) => (
                  <p key={i} className="m-0">
                    Term {i + 1}. You choose how much and how often you save, from 1,000 RWF. You can change the amount or pause saving at any time.
                  </p>
                ))}
              </div>
            </ModalBody>
            <Footer cancel="Cancel" confirm="Accept and join" />
          </ModalContent>
        </Modal>
      </Case>

      <Case id="busy">
        <Modal>
          <Trigger id="busy" label="Open busy" />
          <ModalContent dismissible={!busy}>
            <ModalHeader>
              <ModalTitle>Pay 45,000 RWF?</ModalTitle>
            </ModalHeader>
            <ModalFooter>
              <ModalClose>
                <Button variant="outline" disabled={busy}>
                  Cancel
                </Button>
              </ModalClose>
              <Button loading={busy} data-testid="start-busy" onClick={() => setBusy(true)}>
                Pay 45,000 RWF
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Case>

      <Case id="controlled">
        <Button variant="outline" data-testid="controlled" onClick={() => setControlled(true)}>
          Open controlled
        </Button>
        <Modal
          open={controlled}
          onOpenChange={(o) => {
            setControlled(o);
            setLog(`controlled ${o ? "open" : "closed"}`);
          }}
        >
          <ModalContent>
            <ModalHeader>
              <ModalTitle>Controlled modal</ModalTitle>
            </ModalHeader>
            <Footer cancel="Cancel" confirm="Done" />
          </ModalContent>
        </Modal>
      </Case>

      <Case id="translated">
        <Modal>
          <Trigger id="translated" label="Open French" />
          <ModalContent role="alertdialog" lang="fr">
            <ModalHeader icon="user-remove" iconTone="error">
              <ModalTitle>Retirer la personne à charge de votre couverture médicale ?</ModalTitle>
              <ModalDescription>Uwase Diane perdra sa couverture médicale à la fin de ce mois. Vous pourrez l’ajouter de nouveau plus tard.</ModalDescription>
            </ModalHeader>
            <Footer destructive cancel="Garder la personne à charge" confirm="Retirer la personne à charge" />
          </ModalContent>
        </Modal>
      </Case>

      <Button variant="outline" data-testid="after">
        After the modals
      </Button>
      {/* Makes the page scroll, for the scroll lock check. */}
      <div aria-hidden="true" className="h-[200vh]" />
    </div>
  );
}
