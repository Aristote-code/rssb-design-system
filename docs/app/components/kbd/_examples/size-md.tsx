import { Kbd } from "@/registry/ui/kbd";

export function KeysMedium() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
      <Kbd>Esc</Kbd>
      <Kbd>Enter</Kbd>
      <Kbd>Tab</Kbd>
    </div>
  );
}
