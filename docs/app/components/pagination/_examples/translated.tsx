"use client";

import { Pagination, PaginationSummary, type PaginationText } from "@/registry/ui/pagination";

const FRENCH: Partial<PaginationText> = {
  previous: "Précédent",
  next: "Suivant",
  page: (p) => `Page ${p}`,
  pageOf: (p, c) => `Page ${p} sur ${c}`,
  range: (from, to, total) => `${from}–${to} sur ${total}`,
  rowsPerPage: "Lignes par page",
};

const KINYARWANDA: Partial<PaginationText> = {
  previous: "Ibibanziriza",
  next: "Ibikurikira",
  page: (p) => `Urupapuro ${p}`,
  pageOf: (p, c) => `Urupapuro ${p} kuri ${c}`,
  range: (from, to, total) => `${from}–${to} kuri ${total}`,
  rowsPerPage: "Imirongo kuri buri rupapuro",
};

export function PaginationTranslated() {
  return (
    <div className="grid w-full gap-24">
      <div lang="fr" className="grid gap-12">
        <PaginationSummary page={3} pageSize={10} total={238} text={FRENCH} />
        <Pagination page={3} pageCount={24} getHref={(p) => `?page=${p}#translated`} label="Pages des demandes" text={FRENCH} />
      </div>
      <div lang="rw" className="grid gap-12">
        <PaginationSummary page={3} pageSize={10} total={238} text={KINYARWANDA} />
        <Pagination page={3} pageCount={24} getHref={(p) => `?page=${p}#translated`} label="Impapuro z'ibisabwa" text={KINYARWANDA} />
      </div>
    </div>
  );
}
