import { MonthStatus, type MonthStatusMonth } from "@/registry/ui/month-status";

const fr = {
  monthsShort: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  monthsLong: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
  status: { paid: "Payé", due: "À payer", missed: "Manqué", none: "Non dû" },
  cell: (month: string, year: number, status: "paid" | "due" | "missed" | "none") => `${month} ${year} : ${{ paid: "payé", due: "à payer", missed: "manqué", none: "non dû" }[status]}`,
  list: (items: string[]) => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`),
  summary: ({ paid, expected, missed }: { paid: number; expected: number; missed: string[]; due: string[] }, list: (items: string[]) => string) =>
    `${paid} mois payés sur ${expected}.${missed.length ? ` Manquants : ${list(missed)}.` : ""}`,
};

const months: MonthStatusMonth[] = Array.from({ length: 12 }, (_, i) => ({ year: 2026, month: i + 1, status: i === 2 ? "missed" : "paid" }) as MonthStatusMonth);

export function InFrench() {
  return (
    <div lang="fr">
      <MonthStatus months={months} label="Vos cotisations en 2026" text={fr} />
    </div>
  );
}
