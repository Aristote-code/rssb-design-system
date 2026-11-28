import { Kbd } from "@/registry/ui/kbd";

export function Chords() {
  return (
    <div className="flex flex-wrap items-center gap-24 font-sans text-caption-regular text-secondary">
      <span className="flex items-center gap-8">
        One chip <Kbd>⌘K</Kbd>
      </span>
      <span className="flex items-center gap-8">
        One chip per key
        <span className="flex items-center gap-4">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </span>
      <span className="flex items-center gap-8">
        In sequence
        <span className="flex items-center gap-4">
          <Kbd>G</Kbd> then <Kbd>C</Kbd>
        </span>
      </span>
    </div>
  );
}
