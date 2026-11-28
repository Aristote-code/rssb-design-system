import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Link } from "@/registry/ui/link";
import { InlineLink } from "./_examples/inline";
import { InlineInCaption } from "./_examples/inline-caption";
import { StandaloneMedium } from "./_examples/standalone-md";
import { StandaloneSmall } from "./_examples/standalone-sm";
import { ForwardArrow } from "./_examples/arrow-forward";
import { BackLink } from "./_examples/arrow-back";
import { ExternalInline } from "./_examples/external-inline";
import { ExternalStandalone } from "./_examples/external-standalone";
import { DownloadLink } from "./_examples/download";
import { LinkStates } from "./_examples/states";
import { LinkOrButton } from "./_examples/link-or-button";
import { RouterLink } from "./_examples/router-link";
import { LinksInThreeLanguages } from "./_examples/translated";
import { RecentClaimsCard } from "./_examples/card-footer";
import { DeclarationHelp } from "./_examples/declaration-help";
import { ClaimPageBackLink } from "./_examples/back-to-claim";
import { RelatedLinks } from "./_examples/related-links";
import { SignInHelp } from "./_examples/sign-in-help";
import { NotificationSettingsLink } from "./_examples/settings";
import { ContributionRatesSentence } from "./_examples/hero";

export const metadata: Metadata = { title: "Link" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "link", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

function example(id: string, title: string, file: string, node: ReactNode, notes: string[], opts: { width?: ExampleWidthName; a11y?: string } = {}): ComponentExample {
  return {
    id,
    title,
    notes,
    ...(opts.a11y ? { a11y: opts.a11y } : {}),
    code: source(file),
    render: (
      <ExampleWidth id={id} width={opts.width ?? "fit"}>
        {node}
      </ExampleWidth>
    ),
  };
}

const usageCode = `import { Link } from "@/components/ui/link";

export function LatePaymentNote() {
  return (
    <p className="text-content-regular text-secondary">
      Late declarations pay a 10% penalty. Read the <Link href="/help/penalties">rules on late payment</Link>.
    </p>
  );
}`;

export default function LinkPage() {
  const examples: ComponentExample[] = [
    example("inline", "Inline", "inline", <InlineLink />, ["The default. Inside a sentence the link takes the size, weight and line of its text, in text-link, underlined 4 below the baseline. The words say where it goes."], { width: "form" }),
    example("inline-caption", "Inline in small text", "inline-caption", <InlineInCaption />, ["In caption text the link is caption-sized too: it never sets its own size inside a sentence."], { width: "form" }),
    example("standalone-md", "Standalone", "standalone-md", <StandaloneMedium />, ["On its own line, under a section or a list: content-bold (16/24), the same type as Button variant=\"link\" md."], { width: "fit" }),
    example("standalone-sm", "Standalone small", "standalone-sm", <StandaloneSmall />, ["caption-bold (14/20) beside caption text, in card footers and table rows. The target reaches 24 tall."], { width: "fit" }),
    example("arrow-forward", "With an arrow", "arrow-forward", <ForwardArrow />, ["arrow=\"forward\" adds arrow-right after the label, 4 from it: the link leads on to a list or the next level. 20 at md, 16 at sm."], { width: "fit", a11y: "The arrow is decorative; the words carry the meaning." }),
    example("arrow-back", "Back link", "arrow-back", <BackLink />, ["arrow=\"back\" puts arrow-left before the parent page's title. Write the title, never \"Back\": the link says where it goes. Breadcrumbs use this link on phones."], { width: "fit" }),
    example("external-inline", "External, inline", "external-inline", <ExternalInline />, ["external opens another site in a new tab: target=\"_blank\", rel=\"noopener noreferrer\" and the export icon after the label, 16 inline."], { width: "form", a11y: "The visually hidden words \"(opens in a new tab)\" are read after the label, so the change of context is announced, not only drawn." }),
    example("external-standalone", "External, standalone", "external-standalone", <ExternalStandalone />, ["Open a new tab only for another site, or a page the person keeps open beside a form. Pages of the product open in the same tab."], { width: "fit" }),
    example("download", "File", "download", <DownloadLink />, ["A link to a file says its type and size in the label. download saves it instead of opening it."], { width: "fit" }),
    example("hover-focus", "Hover and focus", "states", <LinkStates />, ["Hover darkens the link one step (text-link-hover) and the underline follows. Tab to it: the focus ring, radius-sm. Visited links keep the same colour."], { width: "form", a11y: "Enter follows the link. Every state keeps the underline, so the link never depends on colour alone." }),
    example("link-or-button", "Link or Button", "link-or-button", <LinkOrButton />, ["A Link goes somewhere: another page, a file, another site. Something that happens on this page (Resend code, Remove, Show more) is a Button; when it has to sit in a line of text, Button variant=\"link\" looks like a link but is a <button>."], { width: "fit", a11y: "Screen readers announce link and button differently, and people expect Enter on a link to navigate. Choose by what happens, not by the look." }),
    example("router-link", "With a router link", "router-link", <RouterLink />, ["asChild renders your router's link (next/link here) with the Link's look. The child carries the href."], { width: "fit" }),
    example("translated", "Kinyarwanda and French", "translated", <LinksInThreeLanguages />, ["Labels and the new-tab words (newTabLabel) come from the translation files. Long standalone labels wrap; the arrow stays on the last line's centre."], { width: "form", a11y: "Set lang on a link in another language than the page." }),
    example("card-footer", "Card footer", "card-footer", <RecentClaimsCard />, ["A standalone sm link with an arrow ends a card that shows only the latest few items."], { width: "form" }),
    example("declaration-help", "Rules in a paragraph", "declaration-help", <DeclarationHelp />, ["An inline link points to the rules the paragraph mentions, in the words of the sentence."], { width: "form" }),
    example("back-to-claim", "Back to a record", "back-to-claim", <ClaimPageBackLink />, ["A task page that is not in a trail leads back to its record with a back link above the title."], { width: "fit" }),
    example("related-links", "Related pages", "related-links", <RelatedLinks />, ["A short list of standalone links at the end of a public page, in a nav with its own name. The external one says so."], { width: "fit" }),
    example("sign-in-help", "Sign-in help", "sign-in-help", <SignInHelp />, ["Help under a sign-in form is a link to the reset page: it goes somewhere."], { width: "fit" }),
    example("settings", "Settings row", "settings", <NotificationSettingsLink />, ["At the end of a settings row a standalone link opens the page where the setting changes."], { width: "form" }),
  ];

  return (
    <ComponentDocPage
      id="link"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <ContributionRatesSentence />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/contributions/late-payment-note.tsx",
        code: usageCode,
        intro: (
          <>
            A <Code>Link</Code> takes the reader somewhere: another page, a place on this page, a file or another site. Inside a sentence use the default 
            <Code>inline</Code> variant; on its own line use <Code>standalone</Code>.
          </>
        ),
        guidance: [
          "A Link only goes somewhere. An action on this page (Resend code, Remove, Show more) is a Button; inside a line of text, Button variant=\"link\".",
          "The words say where the link goes and make sense alone: \"View all claims\", \"contribution rates\". Never \"click here\" or \"read more\" alone.",
          "Links are always underlined and always text-link; there is no visited colour and no disabled link (write plain text instead).",
          "Inline links take the size of their sentence. Standalone links are sm beside caption text and in card footers, md beside body copy.",
          "Use arrow=\"forward\" when the link leads on to a list or the next level, arrow=\"back\" for a link to the parent page with its title.",
          "Set external only for another site or a file the person keeps open beside a form; it opens a new tab and says so.",
          "A link to a file names its type and size: \"Contribution rates 2026 (PDF, 240 KB)\".",
        ],
      }}
      examples={examples}
      cell={({ variant, size, forced }) => (
        <Link href="#cell" variant={variant as "inline" | "standalone"} size={(size as "sm" | "md" | undefined) ?? "md"} {...forced}>
          View statement
        </Link>
      )}
    />
  );
}
