import { Kbd } from "@/registry/ui/kbd";

export function HelpText() {
  return (
    <p className="m-0 font-sans text-content-regular text-primary">
      Press <Kbd>Esc</Kbd> to close the statement without saving, or <Kbd>Ctrl</Kbd> <Kbd>P</Kbd> to print it.
    </p>
  );
}
