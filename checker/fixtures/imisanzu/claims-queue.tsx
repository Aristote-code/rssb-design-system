// IMISANZU back office, Gen 2: the invalidity pension applications queue (Figma 4414:109281), written
// the way it was built before the design system. Deliberately faulty: a proof fixture for rssb. Do
// not copy. Seen in the inventory: hand-made light-grey sidebar, indigo #3F35D6-ish primary, peach
// uppercase status pills, a search too narrow for its placeholder, eye icon buttons, no pagination.
// rssb-pattern: list-page
import { CheckCircle, ChevronDown, Clock, Eye, FileText, Filter, HelpCircle, Home, Search, Users } from "lucide-react";

const stats = [
  { label: "Total Applications", value: "1,046", icon: Users },
  { label: "To Be Reviewed", value: "128", icon: Clock },
  { label: "Approved", value: "312", icon: CheckCircle },
  { label: "Rejected", value: "41", icon: FileText },
];

const rows = [
  { id: "INV-2026-0412", name: "Mukamana Josiane", nid: "1 1985 8 0012345 0 12", date: "12/11/2026", status: "TO BE REVIEWED" },
  { id: "INV-2026-0409", name: "Habimana Jean Bosco", nid: "1 1979 8 0098765 1 04", date: "11/11/2026", status: "TO BE REVIEWED" },
  { id: "INV-2026-0401", name: "Uwimana Claudine", nid: "1 1990 7 0045678 0 33", date: "09/11/2026", status: "IN REVIEW" },
  { id: "INV-2026-0397", name: "Niyonzima Eric", nid: "1 1982 8 0023456 0 21", date: "08/11/2026", status: "APPROVED" },
  { id: "INV-2026-0390", name: "Ingabire Sandrine", nid: "1 1988 7 0034567 1 09", date: "06/11/2026", status: "TO BE REVIEWED" },
  { id: "INV-2026-0384", name: "Mugisha Patrick", nid: "1 1975 8 0067890 0 15", date: "05/11/2026", status: "INACTIVE" },
  { id: "INV-2026-0379", name: "Uwase Aline", nid: "1 1993 7 0056789 0 41", date: "04/11/2026", status: "APPROVED" },
];

export default function ClaimsQueue() {
  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      <aside className="w-[200px] shrink-0 bg-[#F3F4F8] p-4">
        <div className="mb-8 text-xl font-bold text-[#3F35D6]">RSSB</div>
        <nav className="flex flex-col gap-2">
          <a href="/" className="flex items-center gap-2 rounded-md px-3 py-2 text-gray-700">
            <Home size={18} /> Home
          </a>
          <a href="/applications" className="flex items-center gap-2 rounded-md bg-[#E6E4FB] px-3 py-2 font-semibold text-[#3F35D6]">
            <FileText size={18} /> Applications
          </a>
          <a href="/applications/old-age" className="ml-6 px-3 py-2 text-sm text-gray-600">
            Old age Pension
          </a>
          <a href="/help" className="mt-16 flex items-center gap-2 px-3 py-2 text-gray-700">
            <HelpCircle size={18} /> Help & Support
          </a>
        </nav>
      </aside>
      <div className="flex-1">
        <header className="flex justify-end border-b border-gray-200 bg-white px-6 py-3">
          <button className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5">
            <span className="text-sm font-medium">Uwase Diane</span>
            <ChevronDown size={14} />
          </button>
        </header>
        <div className="p-6">
          <h1 className="text-2xl font-bold text-[#111827]">Applications</h1>
          <div className="mt-6 grid grid-cols-4 gap-5">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF0FF]">
                  <s.icon size={20} className="text-[#3F35D6]" />
                </div>
                <p className="mt-3 text-sm text-gray-500">{s.label}</p>
                <p className="text-3xl font-bold">{s.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center gap-3 p-4">
              <div className="relative w-[220px]">
                <input type="text" placeholder="Search by Application No, RSSB Number or NID" className="w-full truncate rounded-lg border border-gray-300 py-2 pl-3 pr-9 text-sm focus:outline-none" />
                <Search size={16} className="absolute right-3 top-2.5 text-gray-400" />
              </div>
              <button className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm">
                <Filter size={14} /> Filter by Status
              </button>
              <button className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm">Order By</button>
              <button className="ml-auto rounded-lg bg-[#3F35D6] px-4 py-2 text-sm font-semibold text-white">New Application</button>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 text-left text-sm">
                  <th className="p-4 font-bold">Application No</th>
                  <th className="p-4 font-bold">Applicant</th>
                  <th className="p-4 font-bold">National ID</th>
                  <th className="p-4 font-bold">Date Applied</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100 text-sm" onClick={() => {}}>
                    <td className="p-4">{r.id}</td>
                    <td className="p-4">{r.name}</td>
                    <td className="p-4">{r.nid}</td>
                    <td className="p-4">{r.date}</td>
                    <td className="p-4">
                      <span className="rounded bg-[#FFE9D9] px-2 py-1 text-xs font-semibold uppercase text-[#C2410C]">{r.status}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button className="rounded-lg border border-[#3F35D6] px-3 py-1 text-[#3F35D6]">Review</button>
                        <button className="rounded-lg bg-[#EEF0FF] p-2">
                          <Eye size={16} />
                        </button>
                        <button className="rounded-lg bg-[#FDECEC] p-2">
                          <FileText size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
