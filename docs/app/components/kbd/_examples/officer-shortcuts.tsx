import { Kbd } from "@/registry/ui/kbd";

const shortcuts: { keys: string[]; then?: boolean; action: string }[] = [
  { keys: ["⌘", "K"], action: "Search members, employers and claims" },
  { keys: ["G", "C"], then: true, action: "Go to the claims queue" },
  { keys: ["G", "A"], then: true, action: "Go to pension applications" },
  { keys: ["J"], action: "Next case in the queue" },
  { keys: ["K"], action: "Previous case in the queue" },
  { keys: ["?"], action: "Show these shortcuts" },
];

export function OfficerShortcuts() {
  return (
    <section aria-labelledby="officer-shortcuts-title" className="flex flex-col gap-12 font-sans">
      <h3 id="officer-shortcuts-title" className="m-0 text-content-bold text-primary">
        Keyboard shortcuts
      </h3>
      <dl className="m-0 flex flex-col">
        {shortcuts.map((s) => (
          <div key={s.action} className="flex items-center justify-between gap-16 border-0 border-b border-solid border-default py-12">
            <dt className="text-caption-regular text-primary">{s.action}</dt>
            <dd className="m-0 flex shrink-0 items-center gap-4 text-caption-regular text-secondary">
              {s.keys.map((k, i) => (
                <span key={k} className="flex items-center gap-4">
                  {i > 0 && s.then ? "then" : null}
                  <Kbd size="sm">{k}</Kbd>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
