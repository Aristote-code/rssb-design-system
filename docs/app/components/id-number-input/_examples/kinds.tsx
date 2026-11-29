import { IdNumberInput } from "@/registry/ui/id-number-input";

export function Kinds() {
  return (
    <div className="flex flex-col gap-24">
      <IdNumberInput kind="national-id" required defaultValue="1199080012345012" />
      <IdNumberInput kind="rssb-number" required defaultValue="10467015e" />
      <IdNumberInput kind="employer-number" required defaultValue="10023456" />
      <IdNumberInput kind="national-id-or-rssb" required />
    </div>
  );
}
