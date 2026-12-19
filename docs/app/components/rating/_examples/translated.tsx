"use client";
import { Rating } from "@/registry/ui/rating";

/* Kinyarwanda: the question, the words and the star names come from the translation files. */
export function Translated() {
  return (
    <div lang="rw">
      <Rating
        label="Serivisi wahawe ku ivuriro yari imeze ite?"
        defaultValue={5}
        text={{ star: (v) => `Inyenyeri ${v}`, summary: (v, m) => `${v} kuri ${m}`, count: (n) => `ibitekerezo ${n}`, stars: ["Mbi cyane", "Mbi", "Biringaniye", "Nziza", "Nziza cyane"] }}
        required
      />
    </div>
  );
}
