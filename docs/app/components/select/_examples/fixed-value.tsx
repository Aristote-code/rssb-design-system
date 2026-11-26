import { Input } from "@/registry/ui/input";
import { SECTORS } from "./sectors";

/* The sector comes from the employer's record and cannot be changed here. A select cannot be
   read-only, so a read-only Input shows the chosen option's label, and a hidden input sends
   the option's value with the form. */
export function SectorFromRegistration({ sector = "manufacturing" }: { sector?: string }) {
  const label = SECTORS.find((s) => s.value === sector)?.label ?? sector;
  return (
    <>
      <Input label="Sector of activity" hint="From your registration with RDB. Contact RSSB to change it." readOnly value={label} />
      <input type="hidden" name="sector" value={sector} />
    </>
  );
}
