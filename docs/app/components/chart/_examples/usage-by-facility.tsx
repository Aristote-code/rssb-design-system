import { Chart } from "@/registry/ui/chart";

export function UsageByFacility() {
  return (
    <Chart
      variant="bar"
      stacked
      title="Medical scheme visits by facility type"
      summary="Visits grew each quarter; pharmacies and health centres account for more than half of them."
      categoryLabel="Quarter"
      series={[
        { key: "pharmacy", label: "Pharmacy" },
        { key: "healthCentre", label: "Health centre" },
        { key: "district", label: "District hospital" },
        { key: "referral", label: "Referral hospital" },
        { key: "clinic", label: "Private clinic" },
      ]}
      data={[
        { label: "Q1", values: { pharmacy: 48_200, healthCentre: 39_100, district: 21_400, referral: 9_800, clinic: 16_300 } },
        { label: "Q2", values: { pharmacy: 51_900, healthCentre: 40_800, district: 22_100, referral: 10_200, clinic: 17_600 } },
        { label: "Q3", values: { pharmacy: 54_300, healthCentre: 42_500, district: 23_900, referral: 10_900, clinic: 18_200 } },
        { label: "Q4", values: { pharmacy: 57_800, healthCentre: 44_100, district: 24_600, referral: 11_400, clinic: 19_900 } },
      ]}
    />
  );
}
