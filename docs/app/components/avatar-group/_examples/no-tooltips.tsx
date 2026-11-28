import { AvatarGroup } from "@/registry/ui/avatar-group";

const dependants = [{ name: "Ishimwe Kevin" }, { name: "Iradukunda Ange" }, { name: "Gisubizo Brian" }];

export function NamesPrinted() {
  return (
    <div className="flex items-center gap-12 font-sans">
      <AvatarGroup label="Dependants" tooltips={false} people={dependants} />
      <p className="m-0 text-caption-regular text-secondary">Ishimwe Kevin, Iradukunda Ange and Gisubizo Brian</p>
    </div>
  );
}
