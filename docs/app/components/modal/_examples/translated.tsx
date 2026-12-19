"use client";

import { Button } from "@/registry/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

const WORDS = {
  fr: {
    trigger: "Retirer la personne à charge",
    title: "Retirer la personne à charge ?",
    description: "Uwase Diane perdra sa couverture médicale à la fin de ce mois. Vous pourrez l’ajouter de nouveau plus tard.",
    keep: "Garder la personne à charge",
    remove: "Retirer la personne à charge",
    close: "Fermer",
  },
  rw: {
    trigger: "Kuramo uwo ufasha",
    title: "Urashaka gukuramo uwo ufasha?",
    description: "Uwase Diane azatakaza ubwishingizi bw’indwara mu mpera z’uku kwezi. Ushobora kongera kumwandika nyuma.",
    keep: "Mugumane",
    remove: "Kuramo uwo ufasha",
    close: "Funga",
  },
};

export function RemoveDependantTranslated() {
  return (
    <div className="flex flex-wrap justify-center gap-12">
      {(["fr", "rw"] as const).map((lang) => {
        const w = WORDS[lang];
        return (
          <Modal key={lang}>
            <ModalTrigger>
              <Button variant="destructive" lang={lang}>
                {w.trigger}
              </Button>
            </ModalTrigger>
            <ModalContent role="alertdialog" lang={lang} text={{ close: w.close }}>
              <ModalHeader icon="user-remove" iconTone="error">
                <ModalTitle>{w.title}</ModalTitle>
                <ModalDescription>{w.description}</ModalDescription>
              </ModalHeader>
              <ModalFooter>
                <ModalClose>
                  <Button variant="outline">{w.keep}</Button>
                </ModalClose>
                <ModalClose>
                  <Button variant="destructive-confirm">{w.remove}</Button>
                </ModalClose>
              </ModalFooter>
            </ModalContent>
          </Modal>
        );
      })}
    </div>
  );
}
