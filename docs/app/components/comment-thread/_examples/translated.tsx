"use client";

import { CommentThread } from "@/registry/ui/comment-thread";

export function NotesRw() {
  return (
    <div lang="rw">
      <CommentThread
        label="Inyandiko ku kirego"
        currentUserId="u-1"
        allowInternal
        text={{
          composerLabel: "Ongeraho inyandiko",
          composerHint: "Ibyo wabonye, wemeje cyangwa wasabye",
          post: "Ohereza inyandiko",
          emptyError: "Andika inyandiko mbere yo kohereza",
          internalOption: "Abakozi ba RSSB bonyine ni bo bayibona",
          internal: "Iy'imbere",
          edited: "Yahinduwe",
          edit: "Hindura",
          delete: "Siba",
          editNamed: (t) => `Hindura inyandiko yo ${t}`,
          deleteNamed: (t) => `Siba inyandiko yo ${t}`,
        }}
        notes={[{ id: "r1", author: { id: "u-1", name: "Mukamana Grace", role: "Umukozi ushinzwe ibirego" }, time: "Ejo", body: "Umukoresha yemeje ko impanuka yabereye ku kazi.", internal: true }]}
      />
    </div>
  );
}
