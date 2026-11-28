# Language switcher: rules for agents

Facts (props, values, tokens) are in [language-switcher.spec.json](language-switcher.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/language-switcher.tsx` to `components/ui/language-switcher.tsx` unchanged (it uses the RSSB Dropdown menu, Button and Icon), then:

```tsx
"use client";

import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function HeaderLanguage({ language, save }: { language: string; save: (code: string) => void }) {
  return <LanguageSwitcher value={language} onValueChange={save} />;
}
```

## Rules

1. **Names.** Each language in its own language: Kinyarwanda, English, Français. Never translated ("French"), never a flag. Translate only `label` ("Language", "Ururimi", "Langue").
2. **Which variant.** The menu (default) in a header: TopBar uses it as `TopBarLanguage`; a public header uses it before the sign-in Button. `variant="inline"` where the switch must be seen without opening anything: the sign-in page, the app's first screen, the public footer.
3. **One per screen.** Never a menu in the header and an inline row on the same screen.
4. **Public pages get URLs.** On the public site pass `getHref` so each language is a link with its own address; shared links and search results keep their language.
5. **Save the choice.** In `onValueChange`, save to the member's profile (or a cookie before sign-in) and load the words. The component already sets `<html lang>`; pass `setDocumentLang={false}` only when the product reloads the page itself.
6. **Only full translations.** Offer a language only when the product is fully translated into it.
7. **Never restyle.** `className` is for layout only (margin, justify); `trigger="outline"` is the one other look.

## Good examples

### In the top bar

```tsx
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";

export function EmployerHeader() {
  return (
    <TopBar title="Declarations">
      <TopBarLanguage defaultValue="en" />
      <TopBarNotifications count={2} />
    </TopBar>
  );
}
```

### A public header

```tsx
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function PublicHeader() {
  return (
    <header className="flex items-center gap-12 bg-surface px-16 py-12">
      <p className="flex-1 text-content-bold text-primary">RSSB</p>
      <LanguageSwitcher defaultValue="rw" />
      <Button variant="primary">Injira</Button>
    </header>
  );
}
```

### Inline under the sign-in form

```tsx
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function SignInFooter() {
  return <LanguageSwitcher variant="inline" defaultValue="en" className="justify-center" />;
}
```

### A public footer with a URL per language

```tsx
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function FooterLanguages({ language }: { language: string }) {
  return <LanguageSwitcher variant="inline" value={language} getHref={(code) => `/${code}/pensions`} />;
}
```

### Translated heading

```tsx
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function KinyarwandaHeader() {
  return <LanguageSwitcher label="Ururimi" defaultValue="rw" />;
}
```

### The product reloads in the new language

```tsx
"use client";

import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function ServerLanguage() {
  return (
    <LanguageSwitcher
      setDocumentLang={false}
      onValueChange={(code) => {
        window.location.href = `/${code}/`;
      }}
    />
  );
}
```

## Bad examples, with the fix

### A Select instead of the switcher

```tsx bad unknown-prop
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function LanguageSelect() {
  return <LanguageSwitcher placeholder="Choose a language" />;
}
```

Fix: the switcher has no placeholder; it always shows the language in use.

### Translated language names (review only)

```tsx bad
import { LanguageSwitcher } from "@/components/ui/language-switcher";

const LANGUAGES = [
  { value: "rw", label: "Kinyarwanda", short: "RW" },
  { value: "fr", label: "French", short: "FR" },
];

export function Translated() {
  return <LanguageSwitcher languages={LANGUAGES} />;
}
```

Fix: write "Français": a French speaker looks for their language's own name.

### Restyled options

```tsx bad colour-literal
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function Restyled() {
  return <LanguageSwitcher variant="inline" className="text-[#3725c7]" />;
}
```

Fix: leave colour to the component.
