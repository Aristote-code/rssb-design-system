"use client";

import * as React from "react";
import { FileUpload, FileUploadItem } from "@/registry/ui/file-upload";

const fr = {
  title: (multiple: boolean) => (multiple ? "Choisissez des fichiers ou glissez-les ici" : "Choisissez un fichier ou glissez-le ici"),
  choose: (multiple: boolean) => (multiple ? "Choisir des fichiers" : "Choisir un fichier"),
  drop: "Déposez pour ajouter",
  added: (n: number) => (n === 1 ? "1 fichier ajouté" : `${n} fichiers ajoutés`),
  tooLarge: (name: string, max: string) => `${name} dépasse ${max}. Choisissez un fichier plus petit`,
  wrongType: (name: string) => `${name} n'est pas d'un type accepté. Choisissez un des types indiqués`,
  progress: (done: string, total: string) => `${done} sur ${total}`,
  uploaded: "Envoyé",
  cancel: (name: string) => `Annuler l'envoi de ${name}`,
  remove: (name: string) => `Supprimer ${name}`,
  retry: "Réessayer",
};

export function FrenchUpload() {
  return (
    <FileUpload label="Acte de naissance de l'enfant à charge" hint="PDF ou JPG, 5 Mo maximum" accept=".pdf,.jpg,.jpeg" maxSize={5 * 1024 * 1024} text={fr}>
      <FileUploadItem name="acte-de-naissance-mugisha.pdf" size={512000} status="complete" onRemove={() => {}} text={fr} />
    </FileUpload>
  );
}
