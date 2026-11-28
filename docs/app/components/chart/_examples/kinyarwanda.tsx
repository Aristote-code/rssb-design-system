import { Chart } from "@/registry/ui/chart";

const AMEZI = [
  ["Mut", 31.4], ["Gas", 30.9], ["Wer", 32.6], ["Mata", 33.1], ["Gic", 32.8], ["Kam", 34.5],
  ["Nya", 35.2], ["Kan", 34.9], ["Nze", 35.8], ["Ukw", 36.4], ["Ugu", 36.1], ["Uku", 37.1],
] as const;

export function MonthlyContributionsKinyarwanda() {
  return (
    <Chart
      lang="rw"
      title="Imisanzu ya buri kwezi, 2026"
      summary="Imisanzu yazamutseho 18% mu mwaka, kuva kuri RWF 31.4B muri Mutarama kugeza kuri RWF 37.1B mu Ukuboza."
      categoryLabel="Ukwezi"
      unit="RWF"
      valueFormat="compact"
      series={[{ key: "amount", label: "Imisanzu" }]}
      data={AMEZI.map(([label, b]) => ({ label, values: { amount: b * 1_000_000_000 } }))}
      text={{
        viewTable: "Reba nk'imbonerahamwe",
        viewChart: "Reba nk'igishushanyo",
        total: "Igiteranyo",
        share: "Ijanisha",
        loading: "Igishushanyo kirimo gufunguka",
        empty: "Nta makuru y'iki gihe",
        keys: "Koresha utubuto tw'imyambi kugira ngo ugende hagati y'imibare.",
      }}
    />
  );
}
