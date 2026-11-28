import { Kbd } from "@/registry/ui/kbd";

/* The footer of a results list: the keys that work in it, hidden from screen readers because the
   list itself follows the listbox keyboard pattern. */
export function MenuFooter() {
  return (
    <div aria-hidden="true" className="flex flex-wrap items-center gap-16 rounded-lg border border-solid border-default bg-surface px-16 py-12 font-sans text-caption-regular text-secondary">
      <span className="flex items-center gap-4">
        <Kbd size="sm">↑</Kbd>
        <Kbd size="sm">↓</Kbd> to move
      </span>
      <span className="flex items-center gap-4">
        <Kbd size="sm">↵</Kbd> to open
      </span>
      <span className="flex items-center gap-4">
        <Kbd size="sm">Esc</Kbd> to close
      </span>
    </div>
  );
}
