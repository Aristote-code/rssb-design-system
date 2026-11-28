import { Chart } from "@/registry/ui/chart";

export function VisitsByFacilityPhone() {
  return (
    <Chart
      title="Visits by facility type, November"
      summary="Pharmacies had the most visits, then health centres."
      categoryLabel="Facility type"
      series={[{ key: "visits", label: "Visits" }]}
      data={[
        { label: "Pharmacy", values: { visits: 19_420 } },
        { label: "Health centre", values: { visits: 14_870 } },
        { label: "District hospital", values: { visits: 8_210 } },
        { label: "Private clinic", values: { visits: 6_540 } },
        { label: "Referral hospital", values: { visits: 3_880 } },
      ]}
    />
  );
}
