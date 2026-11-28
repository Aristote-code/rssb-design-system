"use client";
import { PhotoCapture } from "@/registry/ui/photo-capture";

/* French: every word from text; the Buttons wrap under each other when they need to. */
export function Translated() {
  return (
    <div lang="fr">
      <PhotoCapture
        label="Photo de votre carte d'identité"
        hint="JPG, PNG ou HEIC, jusqu'à 10 Mo."
        text={{
          title: "Prenez une photo ou choisissez-en une sur votre appareil",
          choose: "Choisir une photo",
          take: "Prendre une photo",
          retake: "Reprendre",
          remove: (n) => `Supprimer ${n}`,
          usePhoto: "Utiliser la photo",
          cancel: "Annuler",
          cameraTitle: "Prendre une photo",
          starting: "Démarrage de la caméra",
          chooseInstead: "Choisir une photo",
        }}
        required
      />
    </div>
  );
}
