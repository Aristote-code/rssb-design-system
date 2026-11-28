import { Kbd } from "@/registry/ui/kbd";

export function KeysSmall() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Kbd size="sm">Ctrl</Kbd>
      <Kbd size="sm">K</Kbd>
      <Kbd size="sm">Esc</Kbd>
      <Kbd size="sm">Enter</Kbd>
      <Kbd size="sm">Tab</Kbd>
    </div>
  );
}
