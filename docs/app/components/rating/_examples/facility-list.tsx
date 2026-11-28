import { Rating } from "@/registry/ui/rating";

const facilities = [
  { name: "Kibagabaga Hospital", district: "Gasabo", rating: 4.5, count: 128 },
  { name: "King Faisal Hospital", district: "Gasabo", rating: 4.2, count: 342 },
  { name: "Muhima District Hospital", district: "Nyarugenge", rating: 3.5, count: 87 },
];

/* Member: choose a facility. sm stars in each row, the figure and the count beside them. */
export function FacilityList() {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-default rounded-lg border border-default bg-surface p-0">
      {facilities.map((f) => (
        <li key={f.name} className="flex flex-col gap-4 p-16">
          <span className="text-content-accent text-primary">{f.name}</span>
          <span className="text-caption-regular text-muted">{f.district}</span>
          <Rating readOnly size="sm" label={f.name} value={f.rating} count={f.count} />
        </li>
      ))}
    </ul>
  );
}
