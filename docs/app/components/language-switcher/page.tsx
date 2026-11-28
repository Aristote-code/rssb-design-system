import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { SavedLanguage } from "./_examples/controlled";
import { PublicFooter } from "./_examples/footer";
import { FacilityHeader } from "./_examples/health-facility";
import { LanguageMenu } from "./_examples/hero";
import { InlineSwitcher } from "./_examples/inline";
import { InlineLinks } from "./_examples/inline-links";
import { MemberWelcome } from "./_examples/member-app";
import { MenuSwitcher } from "./_examples/menu";
import { OutlineSwitcher } from "./_examples/outline";
import { PublicHeader } from "./_examples/public-header";
import { ReloadInLanguage } from "./_examples/reload";
import { SignInLanguages } from "./_examples/sign-in";
import { EmployerTopBar } from "./_examples/top-bar";
import { TranslatedLabel } from "./_examples/translated";
import { TwoLanguages } from "./_examples/two-languages";

export const metadata: Metadata = { title: "Language switcher" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "language-switcher", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

function example(id: string, title: string, file: string, node: ReactNode, notes: string[], opts: { width?: ExampleWidthName; a11y?: string; section?: { id: string; title: string } } = {}): ComponentExample {
  return {
    id,
    title,
    notes,
    ...(opts.section ? { section: opts.section } : {}),
    ...(opts.a11y ? { a11y: opts.a11y } : {}),
    code: source(file),
    render: (
      <ExampleWidth id={id} width={opts.width ?? "fit"}>
        {node}
      </ExampleWidth>
    ),
  };
}

const usageCode = `"use client";

import { useRouter } from "next/navigation";
import { LanguageSwitcher } from "@/components/ui/language-switcher";

export function HeaderLanguage({ language }: { language: string }) {
  const router = useRouter();
  return (
    <LanguageSwitcher
      value={language}
      onValueChange={async (next) => {
        await fetch("/api/profile/language", { method: "PUT", body: next });
        router.refresh();
      }}
    />
  );
}`;

export default function LanguageSwitcherPage() {
  const examples: ComponentExample[] = [
    example("menu", "Menu", "menu", <MenuSwitcher />, [
      "The default: a ghost Button with the global icon, the language's name and a chevron, opening a menu of the three languages under a Language heading. The chosen one has the tick.",
      "Below 640 the Button shows the short form (RW, EN, FR) so the header keeps its room.",
    ], { a11y: 'The Button is named "Language: English" and is a menu button (Enter, Space or ArrowDown open it). The items are radio items, each with lang, so a screen reader says "Français" in French.' }),
    example("outline", "Outline trigger", "outline", <OutlineSwitcher />, [
      'trigger="outline" on a public header where the switcher stands alone, without other ghost controls beside it.',
    ]),
    example("inline", "Inline", "inline", <InlineSwitcher />, [
      'variant="inline" shows every language at once: the current one in caption-bold text-primary, the others in text-secondary, 16 apart with a rule between them. Use it where the switch must be seen without opening anything: the sign-in page, the first screen of the app, the footer.',
    ], { a11y: 'A nav landmark named "Language". Without getHref the languages are buttons with aria-pressed; each has lang on it. Targets are 28 tall.' }),
    example("inline-links", "Inline links", "inline-links", <InlineLinks />, [
      "getHref turns the languages into links, one URL per language, with hreflang. Public pages use this, so a shared link and a search result keep their language.",
    ], { a11y: 'The current language is a link with aria-current="true".' }),

    example("controlled", "Saved and controlled", "controlled", <SavedLanguage />, [
      "value and onValueChange: save the choice (the member's profile, a cookie) and load the words. The component sets lang on <html> the moment the person picks, so screen readers change voice before the new words arrive.",
    ], { section: { id: "behaviour", title: "Behaviour" } }),
    example("reload", "The product reloads the page", "reload", <ReloadInLanguage />, [
      "setDocumentLang={false} when the product reloads the page in the new language itself (a server-rendered public site): the reload sets lang.",
    ]),
    example("two-languages", "Two languages", "two-languages", <TwoLanguages />, [
      "languages sets the list. Offer only the languages a product is fully translated into; a half-translated language is worse than none.",
    ]),
    example("translated", "Translated heading", "translated", <TranslatedLabel />, [
      'label is the menu\'s heading and the start of the Button\'s name, from the translation files: "Ururimi" in Kinyarwanda, "Langue" in French. The language names never change: each is always written in its own language.',
    ]),

    example("top-bar", "Employer portal top bar", "top-bar", <EmployerTopBar />, [
      "TopBarLanguage is this switcher, first of the top bar's actions: language, notifications, then the User chip.",
    ], { width: "full", section: { id: "rssb-screens", title: "RSSB screens" } }),
    example("public-header", "Public site header", "public-header", <PublicHeader />, [
      "On public pages it sits before the sign-in Button. The public site opens in Kinyarwanda.",
    ], { width: "wide" }),
    example("sign-in", "Sign-in page", "sign-in", <SignInLanguages />, [
      "The inline row under the sign-in form: a member who cannot read English finds their language before anything else.",
    ], { width: "form" }),
    example("member-app", "Member app welcome", "member-app", <MemberWelcome />, [
      "At the top of the app's first screen, before the member has signed in. The whole screen changes language at once; the screen's own lang follows the choice.",
    ], { width: "form" }),
    example("footer", "Public footer", "footer", <PublicFooter />, [
      "Inline links at the end of the public footer, beside the footer's own links.",
    ], { width: "wide" }),
    example("health-facility", "Health facility portal", "health-facility", <FacilityHeader />, [
      "A facility's staff often work in French: the menu sits beside the page's main action.",
    ], { width: "wide" }),
  ];

  return (
    <ComponentDocPage
      id="language-switcher"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <LanguageMenu />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/components/header-language.tsx",
        code: usageCode,
        intro: (
          <>
            A <Code>LanguageSwitcher</Code> lets people read the product in Kinyarwanda, English or Français. Save the choice in <Code>onValueChange</Code>; the component sets{" "}
            <Code>&lt;html lang&gt;</Code> itself.
          </>
        ),
        guidance: [
          "One switcher per screen: in the top bar (TopBarLanguage) or the public header, or inline on the sign-in page, the app's first screen and the footer.",
          "Name each language in its own language: Kinyarwanda, English, Français. Never translate the names, never use flags.",
          "Use the menu in headers; use inline where the switch must be seen without opening anything.",
          "On public pages give each language its own URL with getHref, so shared links keep their language.",
          "Save the choice to the member's profile, so it follows them to the app and to SMS.",
          "Keep the language names out of the translation files; translate only label.",
        ],
      }}
      examples={examples}
    />
  );
}
