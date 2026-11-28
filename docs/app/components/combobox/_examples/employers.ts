/* Employers registered with RSSB, as a server search returns them: the name, then the TIN and the
   RSSB employer number that tell two similar names apart. Fictional, for the example. */
export type Employer = { value: string; label: string; description: string };

const EMPLOYERS: Employer[] = [
  { value: "1002318", label: "Akagera Logistics Ltd", description: "TIN 102 345 671 · Employer no. 1002318" },
  { value: "1004470", label: "Akagera Valley Farms Cooperative", description: "TIN 103 118 245 · Employer no. 1004470" },
  { value: "1001195", label: "Isango Health Clinic", description: "TIN 101 772 903 · Employer no. 1001195" },
  { value: "1006021", label: "Kivu Coffee Growers Cooperative", description: "TIN 104 560 128 · Employer no. 1006021" },
  { value: "1003307", label: "Kivu Lakeside Hotel Ltd", description: "TIN 102 990 334 · Employer no. 1003307" },
  { value: "1005582", label: "Nyabugogo Traders Ltd", description: "TIN 103 845 017 · Employer no. 1005582" },
  { value: "1000874", label: "Ubumwe Construction Ltd", description: "TIN 100 663 482 · Employer no. 1000874" },
  { value: "1007140", label: "Ubumwe Primary School", description: "TIN 105 201 776 · Employer no. 1007140" },
  { value: "1002966", label: "Umucyo Microfinance Ltd", description: "TIN 102 730 559 · Employer no. 1002966" },
];

const digits = (s: string) => s.replace(/\D/g, "");

/** Stands in for the server: the employers whose name, TIN or number matches, after a short wait. */
export function searchEmployers(query: string): Promise<Employer[]> {
  const q = query.trim().toLowerCase();
  const d = digits(q);
  return new Promise((resolve) =>
    setTimeout(() => resolve(EMPLOYERS.filter((e) => e.label.toLowerCase().includes(q) || (d.length >= 3 && digits(e.description).includes(d)))), 600),
  );
}
