"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/registry/ui/command-menu";

const PAGES = [
  { label: "Cotisations", icon: "money" },
  { label: "Demandes de remboursement", icon: "receipt-text" },
  { label: "Relevés de cotisations", icon: "document-text" },
] as const;
const ACTIONS = [{ label: "Soumettre une demande de remboursement", icon: "receipt-add", description: "Frais médicaux, congé de maternité ou accident du travail" }] as const;

const FR = {
  close: "Fermer",
  loading: "Recherche en cours",
  results: (n: number) => (n === 0 ? "Aucun résultat" : n === 1 ? "1 résultat" : `${n} résultats`),
  move: "pour se déplacer",
  open: "pour ouvrir",
  dismiss: "pour fermer",
  emptyTitle: (q: string) => `Aucun résultat pour « ${q} »`,
  emptyDescription: "Vérifiez l'orthographe, ou cherchez par numéro de membre.",
};

export function TranslatedSearch() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const match = (s: string) => s.toLowerCase().includes(query.trim().toLowerCase());
  const pages = PAGES.filter((p) => match(p.label));
  const actions = ACTIONS.filter((a) => match(a.label));

  return (
    <div lang="fr">
      <Button variant="outline" leadingIcon="search-normal" onClick={() => setOpen(true)}>
        Rechercher
      </Button>
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        label="Rechercher des pages et des actions"
        query={query}
        onQueryChange={setQuery}
        text={FR}
        lang="fr"
      >
        <CommandMenuGroup heading="Pages">
          {pages.map((p) => (
            <CommandMenuItem key={p.label} icon={p.icon}>
              {p.label}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        <CommandMenuGroup heading="Actions">
          {actions.map((a) => (
            <CommandMenuItem key={a.label} icon={a.icon} description={a.description}>
              {a.label}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        {!pages.length && !actions.length ? <CommandMenuEmpty query={query} /> : null}
      </CommandMenu>
    </div>
  );
}
