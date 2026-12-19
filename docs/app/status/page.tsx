import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/docs/DocPage";
import { DocTable } from "@/components/docs/DocTable";
import type { TocItem } from "@/components/docs/OnThisPage";
import { StatusBadge } from "@/components/docs/StatusBadge";
import { Code, H2, P, PageHeader } from "@/components/docs/Typography";
import { GUIDE_PAGES, compareEntries, groupTitle } from "@/lib/nav";
import { componentEntries } from "@/lib/nav-server";
import { STATUS_ORDER, statusInfo } from "@/lib/status";

export const metadata: Metadata = { title: "Status" };

/*
 * Generated: every component (docs/scripts/spec-meta/*.json, its `status`) and every pattern,
 * guide and message page (lib/nav.ts GUIDES, approved by definition). A new component shows here
 * on its own; nothing on this page is typed by hand.
 */

const toc: TocItem[] = [
  { id: "what-each-status-means", title: "What each status means", level: 2 },
  { id: "every-component-and-pattern", title: "Every component and pattern", level: 2 },
];

export default function StatusPage() {
  const entries = [...componentEntries(), ...GUIDE_PAGES].sort(compareEntries);
  const statuses = [...new Set([...STATUS_ORDER, ...entries.map((e) => e.status)])].filter((s) => entries.some((e) => e.status === s));
  const count = (s: string) => entries.filter((e) => e.status === s).length;
  const others = entries.filter((e) => e.status !== "approved");

  return (
    <DocPage href="/status" toc={toc}>
      <PageHeader
        title="Status"
        lead="Which components and patterns are ready for products. Use an approved one as it is; leave anything else out of products until it is approved."
      />
      <div className="md:pt-20">
        <P>
          {entries.length} components and patterns, {count("approved")} of them approved.
          {others.length > 0 && (
            <>
              {" "}
              Not approved:{" "}
              {others.map((e, i) => (
                <span key={e.id}>
                  {i > 0 && ", "}
                  <Link href={e.page} className="prose-a">
                    {e.name}
                  </Link>
                </span>
              ))}
              .
            </>
          )}{" "}
          A copied file names the version it came from: run <Code>npx rssb status</Code> in a product to see which copies are older.
        </P>

        <H2 id="what-each-status-means">What each status means</H2>
        <DocTable
          caption="What each status means"
          columns={[{ label: "Status", width: "24%" }, { label: "Meaning" }]}
          rows={statuses.map((s) => {
            const note = statusInfo(s).note;
            return { key: s, cells: [<StatusBadge key="b" status={s} />, note.charAt(0).toUpperCase() + note.slice(1)] };
          })}
        />

        <H2 id="every-component-and-pattern">Every component and pattern</H2>
        <P>In the sidebar&apos;s order. The sidebar and each page header show the badge of anything that is not approved.</P>
        <DocTable
          caption="Every component and pattern with its status"
          columns={[{ label: "Name", width: "40%" }, { label: "Group", width: "30%" }, { label: "Status" }]}
          rows={entries.map((e) => ({
            key: e.id,
            cells: [
              <Link key="n" href={e.page} className="prose-a">
                {e.name}
              </Link>,
              groupTitle(e.group),
              <StatusBadge key="s" status={e.status} />,
            ],
          }))}
        />
      </div>
    </DocPage>
  );
}
