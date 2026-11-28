"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const TERMS = [
  ["Who can join", "Any person aged 16 or over who lives in Rwanda or is a Rwandan living abroad, whether or not they are employed."],
  ["How much you save", "You choose how much and how often you save, from 1,000 RWF. You can change the amount or pause saving at any time."],
  ["Government contribution", "The government adds a matching contribution to your savings each year, up to the limit set for that year. It is paid in January for the year before."],
  ["When you can withdraw", "You can take out your savings when you reach 55, or earlier to buy a first home, after at least 5 years of saving."],
  ["If you stop saving", "Your savings stay in your account and keep growing. You can start saving again whenever you want."],
  ["Your information", "RSSB uses your National ID and phone number to manage your account and to send you statements. We never share them for marketing."],
];

export function SavingsTerms() {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="document-text">
          Read the terms
        </Button>
      </ModalTrigger>
      <ModalContent size="lg">
        <ModalHeader icon="document-text">
          <ModalTitle>Terms of the long-term savings scheme</ModalTitle>
        </ModalHeader>
        <ModalBody aria-label="Terms of the long-term savings scheme">
          <div className="flex flex-col gap-24">
            {TERMS.concat(TERMS).map(([title, text], i) => (
              <section key={i} className="flex flex-col gap-4">
                <h3 className="m-0 text-content-bold text-primary">{title}</h3>
                <p className="m-0">{text}</p>
              </section>
            ))}
          </div>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Cancel</Button>
          </ModalClose>
          <ModalClose>
            <Button>Accept and join</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
