import { Chart } from "@/registry/ui/chart";

export function MembersByProvince() {
  return (
    <Chart
      title="Active members by province"
      summary="Kigali City has the most active members, almost twice as many as the Eastern Province."
      categoryLabel="Province"
      orientation="horizontal"
      series={[{ key: "members", label: "Active members" }]}
      data={[
        { label: "Kigali City", values: { members: 412_870 } },
        { label: "Eastern Province", values: { members: 218_340 } },
        { label: "Southern Province", values: { members: 196_115 } },
        { label: "Northern Province", values: { members: 142_906 } },
        { label: "Western Province", values: { members: 171_552 } },
      ]}
    />
  );
}
