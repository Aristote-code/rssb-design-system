// IMISANZU back office, Gen 2: the invalidity pension applications queue (Figma 4414:109281), written
// the way it was built before the design system. Deliberately faulty: a proof fixture for rssb. Do
// not copy. Seen in the inventory: hand-made light-grey sidebar, indigo #3F35D6-ish primary, peach
// uppercase status pills, a search too narrow for its placeholder, eye icon buttons, no pagination.
// rssb-pattern: list-page
import { CheckCircle, Clock, FileText, HelpCircle, Users } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

const stats = [
  { label: "Total Applications", value: "1,046", icon: Users },
  { label: "To Be Reviewed", value: "128", icon: Clock },
  { label: "Approved", value: "312", icon: CheckCircle },
  { label: "Rejected", value: "41", icon: FileText },
];

const rows = [
  { id: "INV-2026-0412", name: "Mukamana Josiane", nid: "1 1985 8 0012345 0 12", date: "12/11/2026", status: "To be reviewed" },
  { id: "INV-2026-0409", name: "Habimana Jean Bosco", nid: "1 1979 8 0098765 1 04", date: "11/11/2026", status: "To be reviewed" },
  { id: "INV-2026-0401", name: "Uwimana Claudine", nid: "1 1990 7 0045678 0 33", date: "09/11/2026", status: "In review" },
  { id: "INV-2026-0397", name: "Niyonzima Eric", nid: "1 1982 8 0023456 0 21", date: "08/11/2026", status: "Approved" },
  { id: "INV-2026-0390", name: "Ingabire Sandrine", nid: "1 1988 7 0034567 1 09", date: "06/11/2026", status: "To be reviewed" },
  { id: "INV-2026-0384", name: "Mugisha Patrick", nid: "1 1975 8 0067890 0 15", date: "05/11/2026", status: "Inactive" },
  { id: "INV-2026-0379", name: "Uwase Aline", nid: "1 1993 7 0056789 0 41", date: "04/11/2026", status: "Approved" },
];

export default function ClaimsQueue() {
  return (
    <div className="flex min-h-screen bg-subtle">
      <aside className="w-[200px] shrink-0 bg-muted p-16">
        <div className="mb-32 text-highlight-medium text-link">RSSB</div>
        <nav className="flex flex-col gap-8">
          <a href="/" className="flex items-center gap-8 rounded-md px-12 py-8 text-secondary">
            <Icon name="home" /> Home
          </a>
          <a href="/applications" className="flex items-center gap-8 rounded-md bg-primary-subtle px-12 py-8 text-content-bold text-link">
            <Icon name="document-text" /> Applications
          </a>
          <a href="/applications/old-age" className="ml-24 px-12 py-8 text-caption-regular text-secondary">
            Old age Pension
          </a>
          <a href="/help" className="mt-64 flex items-center gap-8 px-12 py-8 text-secondary">
            <HelpCircle size={18} /> Help & Support
          </a>
        </nav>
      </aside>
      <div className="flex-1">
        <header className="flex justify-end border-b border-default bg-surface px-24 py-12">
          <Button variant="outline">
            <span className="text-caption-medium">Uwase Diane</span>
            <Icon name="chevron-down" />
          </Button>
        </header>
        <div className="p-24">
          <h1 className="text-feature-bold text-primary">Applications</h1>
          <div className="mt-24 grid grid-cols-4 gap-24">
            {stats.map((s) => (
              <div key={s.label} className="rounded-lg bg-surface p-24 shadow-subtle">
                <div className="flex h-40 w-40 items-center justify-center rounded-md bg-primary-subtle">
                  <s.icon size={20} className="text-link" />
                </div>
                <p className="mt-12 text-caption-regular text-muted">{s.label}</p>
                <p className="text-heading-4">{s.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-24 rounded-lg border border-default bg-surface">
            <div className="flex items-center gap-12 p-16">
              <div className="relative w-[220px]">
                <input type="text" placeholder="Search by Application No, RSSB Number or NID" className="w-full rounded-md border border-soft py-8 pl-12 pr-40 text-caption-regular focus:outline-none focus-visible:focus-ring" />
                <Icon name="search-normal" size={16} className="absolute right-12 top-12 text-muted" />
              </div>
              <Button variant="outline">
                <Icon name="filter" /> Filter by Status
              </Button>
              <Button variant="outline">Order By</Button>
              <Button className="ml-auto">New Application</Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Application No</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>National ID</TableHead>
                  <TableHead>Date Applied</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id} onClick={() => {}}>
                    <TableCell>{r.id}</TableCell>
                    <TableCell>{r.name}</TableCell>
                    <TableCell>{r.nid}</TableCell>
                    <TableCell>{r.date}</TableCell>
                    <TableCell>
                      <span className="rounded-sm bg-warning-subtle px-8 py-4 text-label-sm text-error">{r.status}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-8">
                        <Button variant="outline">Review</Button>
                        <button className="rounded-md bg-primary-subtle p-8">
                          <Icon name="eye" />
                        </button>
                        <button className="rounded-md bg-error-subtle p-8">
                          <Icon name="document-text" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
