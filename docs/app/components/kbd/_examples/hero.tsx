import { Kbd } from "@/registry/ui/kbd";

export function ShortcutHints() {
  return (
    <p className="m-0 flex flex-wrap items-center gap-x-16 gap-y-8 font-sans text-caption-regular text-secondary">
      <span className="flex items-center gap-4">
        <Kbd>⌘K</Kbd> Search
      </span>
      <span className="flex items-center gap-4">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd> Move
      </span>
      <span className="flex items-center gap-4">
        <Kbd>↵</Kbd> Open
      </span>
      <span className="flex items-center gap-4">
        <Kbd>Esc</Kbd> Close
      </span>
    </p>
  );
}
