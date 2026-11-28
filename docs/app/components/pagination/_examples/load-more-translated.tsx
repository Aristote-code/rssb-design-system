"use client";

import { PaginationLoadMore } from "@/registry/ui/pagination";

export function LoadMoreTranslated() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-48">
      <PaginationLoadMore
        lang="rw"
        shown={20}
        total={248}
        onLoadMore={() => {}}
        text={{ loadMore: "Erekana ibindi", shownOf: (shown, total) => `${shown} kuri ${total}`, shownAll: (total) => `Byose uko ari ${total}` }}
      />
      <PaginationLoadMore
        lang="fr"
        shown={20}
        total={248}
        onLoadMore={() => {}}
        text={{ loadMore: "Afficher plus", shownOf: (shown, total) => `${shown} sur ${total} affichés`, shownAll: (total) => `Les ${total} sont affichés` }}
      />
    </div>
  );
}
