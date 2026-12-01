import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/docs/DocPage";
import type { TocItem } from "@/components/docs/OnThisPage";
import { H3, P, PageHeader } from "@/components/docs/Typography";

export const metadata: Metadata = { title: "Introduction" };

const toc: TocItem[] = [
  { id: "who-it-is-for", title: "Who it is for", level: 2 },
  { id: "how-to-start", title: "How to start", level: 2 },
  { id: "languages", title: "Languages", level: 2 },
];

export default function IntroductionPage() {
  return (
    <DocPage href="/introduction" toc={toc} measure="prose">
      <PageHeader
        title="Introduction"
        lead="The RSSB design system is the shared set of tokens, components and rules that Rwanda Social Security Board services are built from."
      />
      <div className="md:pt-20">
        <P>
          It holds the colours, type, spacing, radius, shadows and icons of RSSB products, the React components built
          from them, and the rules for using both. Every part is accessible by default: text is at least 4.5:1, every
          action works from the keyboard and shows a visible focus ring.
        </P>

        <H3 as="h2" id="who-it-is-for">Who it is for</H3>
        <ul className="prose-ul">
          <li>Designers, who draw RSSB screens with the same tokens and components.</li>
          <li>Developers, who copy the components and the Tailwind preset into RSSB products.</li>
          <li>
            AI agents, who build RSSB screens from the written rules. The system is written for them first: every rule
            has a check, and every page is also plain markdown.
          </li>
        </ul>

        <H3 as="h2" id="how-to-start">How to start</H3>
        <ul className="prose-ul">
          <li>
            Install it: see{" "}
            <Link href="/installation" className="prose-a">
              Installation
            </Link>
            , which sets up a product, adds components and connects your AI tools.
          </li>
          <li>
            Read <a href="/DESIGN.md" className="prose-a">DESIGN.md</a>: the rules for colour, type, spacing,
            radius, elevation, focus and writing.
          </li>
          <li>
            Agents read <a href="/AGENTS.md" className="prose-a">AGENTS.md</a> next: what to copy, what to run,
            and what to do when the system lacks something.
          </li>
          <li>
            <a href="/llms.txt" className="prose-a">llms.txt</a> lists every page as markdown.
          </li>
          <li>
            Then open a component, starting with{" "}
            <Link href="/components/button" className="prose-a">
              Button
            </Link>
            , and the{" "}
            <Link href="/foundations/colour" className="prose-a">
              colour foundations
            </Link>
            .
          </li>
        </ul>

        <H3 as="h2" id="languages">Languages</H3>
        <P>
          The system and its documentation are written in English. RSSB products ship in Kinyarwanda, English and French,
          so components never fix the width of text: labels wrap and button labels are never cut short.
        </P>
      </div>
    </DocPage>
  );
}
