# Text change: rules for agents

A text before and after an edit with only the changed words marked, so a reviewer sees at once what someone changed: an edited text message in an audit log, a corrected address, a reworded note. Removed words, in the text before, are a `<del>` struck through in `text-error` on a `bg-error-subtle` fill; added words, in the text after, an `<ins>` in `text-success` on a `bg-success-subtle` fill, never underlined; everything else reads as plain text. Facts (props, values, tokens) are in [text-change.spec.json](text-change.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/text-change.tsx` to `components/ui/text-change.tsx` unchanged, then:

```tsx
import { TextChange } from "@/components/ui/text-change";

export function MessageChanges({ before, after }: { before: string; after: string }) {
  return <TextChange before={before} after={after} />;
}
```

## Don'ts

| Don't | Why |
|---|---|
| Don't show only the changed words ("Questions? Call" → "Help: call"). | The reader needs the sentence around a change to judge it. Both texts stay whole. |
| Don't mark the whole text, or colour a text red or green. | Then nothing stands out; mark only the words that changed. |
| Don't mark a change with colour alone. | Removed words are struck through; each text sits under its label ("Before", "After"); screen readers hear "removed:" and "added:". |
| Don't underline added words. | An underline on added text reads as a link. The fill marks it. |
| Don't put the two texts side by side on a phone. | One above the other, the text before first. |
| Don't hand-build the marks with spans and tints. | Use TextChange: it compares the words, joins a rewritten phrase into one mark and gives screen readers the words. |
| Don't use it for a record's history. | Who changed what and when is a [Timeline](timeline.md); open the changes from it. |

## Rules

1. **For reviewing an edit.** Use it wherever someone checks what another person changed in a text: an edited message, a corrected field, a reworded note. Not for a form the person is still filling in.
2. **Both texts, whole.** `show="both"` (the default) draws the text before, then the text after under it, 16 apart, each under its label. In a layout that labels the texts itself (two block rows of DrawerDetails, a DescriptionList), draw one text in each with `show="before"` and `show="after"`.
3. **Only the changed words are marked,** word by word. Changed words next to each other, and the spaces between them, are one mark, so a rewritten phrase reads as one change. Identical texts have no mark.
4. **Never colour alone, never a link look.** Removed: struck through, `text-error` on a `bg-error-subtle` fill. Added: `text-success` on a `bg-success-subtle` fill, with no underline (an underline reads as a link). Both fills have a little room at the sides and rounded corners, and carry on to the next line when a change wraps. Each text is under its label. Both pairs pass 4.5:1 in both themes.
5. **Screen readers.** Each mark starts with visually hidden words ("removed:", "added:"), because most screen readers do not announce `<del>` and `<ins>`.
6. **Words from the translation files.** The labels and the screen-reader words come from `text`; set `lang` on a text in another language.
7. **Plain text.** `before` and `after` are strings; the component compares words, not markup. A secret (a sign-in code) is hidden before it is passed in.
8. **Never restyle.** `className` is for layout only (margin, width, grid placement); colours, type and radius come from the component.

## Good examples

### An edited text message in an audit log

```tsx
import { TextChange } from "@/components/ui/text-change";

export function EditedMessage() {
  return (
    <TextChange
      before="RSSB: Chantal, your household's Mutuelle de santé ends on 31 Dec. Renew it for 2027 to stay covered. Ref MS2612J609. Questions? Call 4044."
      after="RSSB: Chantal, your household's Mutuelle de santé ends on 31 Dec. Renew it for 2027 to stay covered. Ref MS2612J609. Help: call 4044."
    />
  );
}
```

### In a drawer's details, one text per row

```tsx
import { DrawerDetail, DrawerDetails } from "@/components/ui/drawer";
import { TextChange } from "@/components/ui/text-change";

export function ChangesInDrawer({ before, after }: { before: string; after: string }) {
  return (
    <DrawerDetails>
      <DrawerDetail icon="message-text" label="Before" block>
        <TextChange before={before} after={after} show="before" />
      </DrawerDetail>
      <DrawerDetail icon="edit" label="After" block>
        <TextChange before={before} after={after} show="after" />
      </DrawerDetail>
    </DrawerDetails>
  );
}
```

### A corrected field

```tsx
import { TextChange } from "@/components/ui/text-change";

export function CorrectedAddress() {
  return <TextChange before="KG 11 Ave, Kacyiru, Gasabo, Kigali" after="KG 17 Ave, Kimihurura, Gasabo, Kigali" />;
}
```

### Added words marked by their fill, not an underline

```tsx
import { TextChange } from "@/components/ui/text-change";

export function ChangedHelpLine() {
  // "Help: call" in the text after sits on the success-subtle fill in text-success, with no underline,
  // so nobody takes it for a link.
  return <TextChange before="Questions? Call 4044." after="Help: call 4044." show="after" />;
}
```

### Translated

```tsx
import { TextChange } from "@/components/ui/text-change";

export function FrenchChange() {
  return (
    <TextChange
      lang="fr"
      text={{ before: "Avant", after: "Après", removed: "supprimé :", added: "ajouté :" }}
      before="Votre déclaration de novembre est due le 15 décembre."
      after="Votre déclaration de novembre est due le 20 décembre."
    />
  );
}
```

## Bad examples, with the fix

### Hand-built marks in colour only

```tsx bad colour-literal
export function Changes() {
  return (
    <p>
      Ref MS2612J609. <span style={{ color: "#d92d20" }}>Questions? Call</span> 4044.
    </p>
  );
}
```

Fix: `<TextChange before={before} after={after} />`: the removed words struck through in text-error on the error-subtle fill, the added ones in text-success on the success-subtle fill, and "removed:" and "added:" for screen readers.

### Restyled marks

```tsx bad colour-literal
import { TextChange } from "@/components/ui/text-change";

export function Loud({ before, after }: { before: string; after: string }) {
  return <TextChange className="bg-[#fee4e2]" before={before} after={after} />;
}
```

Fix: leave the colours to the component; `className` is for layout only.

### An underline on added text reads as a link

```tsx bad colour-literal
export function AddedAsLink() {
  return (
    <p>
      Ref MS2612J609. <ins className="underline text-[#15a65e]">Help: call</ins> 4044.
    </p>
  );
}
```

Fix: `<TextChange before={before} after={after} show="after" />`: added words sit on the success-subtle fill in text-success, never underlined, so they never look like a link.
