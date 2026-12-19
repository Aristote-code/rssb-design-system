"use client";
import * as React from "react";
import { RichTextEditor } from "@/registry/ui/rich-text-editor";

/** Test fixture (not in the nav, not indexed): an editor that reports its HTML, an over-limit one, error, disabled and Kinyarwanda, one per [data-case] cell, for tests/rich-text-editor.test.mjs. */
export default function RichTextEditorFixtures() {
  const [html, setHtml] = React.useState("");
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Rich text editor fixtures</h1>
      <div data-case="edit">
        <RichTextEditor label="Comment" hint="What you checked." onValueChange={setHtml} characterLimit={200} name="comment" placeholder="Write a comment" required />
        <output data-part="html">{html}</output>
      </div>
      <div data-case="seeded">
        <RichTextEditor label="Seeded" defaultValue="<p>Hello <b>bold</b> <script>alert(1)</script><a href='javascript:alert(1)'>bad</a> <a href='https://rssb.rw'>good</a></p><div>Loose div</div>" rows={3} />
      </div>
      <div data-case="over">
        <RichTextEditor label="Over" defaultValue="<p>This text is longer than twenty characters.</p>" characterLimit={20} required />
      </div>
      <div data-case="error">
        <RichTextEditor label="In error" error="Write a comment before you return the claim" rows={2} required />
      </div>
      <div data-case="disabled">
        <RichTextEditor label="Disabled" defaultValue="<p>Read only now.</p>" rows={2} disabled />
      </div>
      <div data-case="rw" lang="rw">
        <RichTextEditor label="Igitekerezo cy'umukozi" text={{ bulletList: "Urutonde", numberedList: "Nimero", bulletListLabel: "Urutonde rw'utudomo", numberedListLabel: "Urutonde rwa nimero", bold: "Inyuguti zibyibushye" }} rows={2} required />
      </div>
    </main>
  );
}
