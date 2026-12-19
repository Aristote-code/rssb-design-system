import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocPage } from "@/components/docs/DocPage";
import { DocTable } from "@/components/docs/DocTable";
import type { TocItem } from "@/components/docs/OnThisPage";
import { SourceBlock } from "@/components/docs/SourceBlock";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";

export const metadata: Metadata = { title: "Localisation" };

/*
 * The Kinyarwanda words in the example are the ones the Modal and Pagination pages already use
 * (app/components/modal/fixtures/cases.tsx, app/components/pagination/_examples/translated.tsx).
 * The Intl outputs were run in Node 26 (ICU 78); a browser with another ICU can differ by a space.
 */

const EXAMPLE = `"use client";

import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { useTranslation } from "@/lib/i18n"; // the product's own: t(key, values) reads messages/rw.json

// messages/rw.json
// "signOut.title": "Urashaka gusohoka?",
// "signOut.stay": "Oya",
// "signOut.confirm": "Yego, sohoka",
// "claims.pages": "Impapuro z'ibisabwa",
// "rssb.close": "Funga",
// "rssb.previous": "Ibibanziriza",
// "rssb.next": "Ibikurikira",
// "rssb.page": "Urupapuro {page}",
// "rssb.pageOf": "Urupapuro {page} kuri {count}"

type Props = { page: number; signingOut: boolean; onSigningOutChange: (open: boolean) => void; onSignOut: () => void };

export function Claims({ page, signingOut, onSigningOutChange, onSignOut }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <Pagination
        page={page}
        pageCount={24}
        getHref={(p) => \`?page=\${p}\`}
        label={t("claims.pages")}
        text={{
          previous: t("rssb.previous"),
          next: t("rssb.next"),
          page: (p) => t("rssb.page", { page: p }),
          pageOf: (p, count) => t("rssb.pageOf", { page: p, count }),
        }}
      />
      <Modal open={signingOut} onOpenChange={onSigningOutChange}>
        <ModalContent text={{ close: t("rssb.close") }}>
          <ModalHeader>
            <ModalTitle>{t("signOut.title")}</ModalTitle>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>
              <Button variant="outline">{t("signOut.stay")}</Button>
            </ModalClose>
            <Button onClick={onSignOut}>{t("signOut.confirm")}</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}`;

const MONEY = `const money = new Intl.NumberFormat(lang, { style: "currency", currency: "RWF", currencyDisplay: "code" });

money.format(694842);
// en  "RWF 694,842"
// fr  "694 842 RWF"
// rw  "RWF 694.842"`;

const toc: TocItem[] = [
  { id: "three-languages", title: "Three languages", level: 2 },
  { id: "component-words", title: "A component's own words", level: 2 },
  { id: "example", title: "Example", level: 3 },
  { id: "product-words", title: "The product's words", level: 2 },
  { id: "numbers-money-dates", title: "Numbers, money and dates", level: 2 },
];

export default function LocalisationPage() {
  return (
    <DocPage href="/localisation" toc={toc}>
      <PageHeader
        title="Localisation"
        lead="RSSB products speak Kinyarwanda, English and French. Every component takes its own words from your translation files through one prop, text, and English is the default."
      />

      <H2 id="three-languages">Three languages</H2>
      <DocTable
        caption="The languages of an RSSB product"
        columns={[{ label: "Code", width: "16%" }, { label: "Language" }]}
        rows={[
          { key: "rw", cells: [<Code key="c">rw</Code>, "Kinyarwanda"] },
          { key: "en", cells: [<Code key="c">en</Code>, "English (the default)"] },
          { key: "fr", cells: [<Code key="c">fr</Code>, "French"] },
        ]}
      />
      <P>
        The person picks one in the{" "}
        <Link href="/components/top-bar" className="prose-a">
          Top bar
        </Link>
        &apos;s language menu (<Code>TopBarLanguage</Code>), and the product keeps the choice. Set <Code>lang</Code> on <Code>{"<html>"}</Code> to the chosen code when the page is rendered;{" "}
        <Code>TopBarLanguage</Code> updates it when the person changes language. Set <Code>lang</Code> on a passage in another language than the page, so screen readers pronounce it right. Kinyarwanda and French words often run longer than English ones.
      </P>

      <H2 id="component-words">A component&apos;s own words</H2>
      <P>
        The words a component brings with it (Close, Remove, Dismiss, Menu, Clear search, Previous, Next, &quot;(opens in a new tab)&quot; and the names screen readers read) go in one prop:{" "}
        <Code>text</Code>. Each component exports its type (<Code>ModalText</Code>, <Code>PaginationText</Code>) and its English default (<Code>defaultModalText</Code>). Pass only the keys you
        translate; the rest stay English. The keys are listed in each component&apos;s API table.
      </P>
      <P>Keep these words in your translation files beside your own, and pass them to each component from there.</P>

      <H3 id="example">Example</H3>
      <P>A Pagination and a Modal in Kinyarwanda. The pagination&apos;s buttons and the modal&apos;s close button get their words through <Code>text</Code>; the pagination&apos;s name, the title and the buttons are the product&apos;s own.</P>
      <SourceBlock path="app/claims/claims.tsx" code={EXAMPLE} lang="tsx" />

      <H2 id="product-words">The product&apos;s words</H2>
      <P>
        Words the product writes for each use stay their own props and are translated by the product: a field&apos;s <Code>label</Code>, a Button&apos;s words, a page&apos;s <Code>title</Code>, a
        Pagination&apos;s <Code>label</Code>. Components wrap long words; they never cut them.
      </P>

      <H2 id="numbers-money-dates">Numbers, money and dates</H2>
      <P>
        Format numbers, money and dates for the chosen language with <Code>Intl</Code>, the formatter built into JavaScript. Amounts are in Rwandan francs, with no decimals:
      </P>
      <div className="mt-16">
        <CodeBlock code={MONEY} lang="tsx" lineNumbers={false} label="Money in the chosen language" />
      </div>
      <P>
        Format a value once, on the server or in the browser, so both write the same characters. Some components format for you: a{" "}
        <Link href="/components/description-list" className="prose-a">
          Description list
        </Link>{" "}
        writes amounts and dates in the three languages from its <Code>locale</Code>, and <Code>formatAmount</Code> (Amount input) and <Code>formatDate</Code> (Date picker) give the way those fields
        show a value.
      </P>
    </DocPage>
  );
}
