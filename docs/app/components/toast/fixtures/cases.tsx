"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Toast, ToastProvider, useToast, type ToastVariant } from "@/registry/ui/toast";

/**
 * Test fixture body: static toasts of every variant (with and without description, action and
 * close), then buttons that show live toasts through useToast. ?duration=<ms> shortens the
 * provider's duration for the timer tests.
 */
const VARIANTS: ToastVariant[] = ["info", "success", "warning", "error"];

function Triggers() {
  const { toast, dismiss } = useToast();
  const [undone, setUndone] = React.useState(0);
  return (
    <section aria-label="Live toasts" className="grid gap-8">
      <h2 className="text-content-bold">Live</h2>
      <div className="flex flex-wrap gap-8">
        {VARIANTS.map((v) => (
          <Button key={v} variant="outline" size="sm" data-testid={`show-${v}`} onClick={() => toast({ variant: v, title: `${v} toast`, description: "Details of it." })}>
            Show {v}
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          data-testid="show-action"
          onClick={() => toast({ title: "Dependant removed", action: { label: "Undo", onClick: () => setUndone((n) => n + 1) } })}
        >
          Show with action
        </Button>
        <Button variant="outline" size="sm" data-testid="show-replace" onClick={() => toast({ id: "same", title: "Replaced toast" })}>
          Show same id
        </Button>
        <Button variant="ghost" size="sm" data-testid="clear" onClick={() => dismiss()}>
          Clear all
        </Button>
      </div>
      <p data-testid="undone" data-count={undone}>
        Undone {undone}
      </p>
    </section>
  );
}

export function ToastCases() {
  const [duration, setDuration] = React.useState<number | undefined>(undefined);
  React.useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("duration");
    if (d) setDuration(Number(d));
  }, []);
  return (
    <ToastProvider duration={duration}>
      <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
        <h1 className="text-heading-4">Toast fixtures</h1>
        <section aria-label="Static toasts" className="grid max-w-measure-narrow gap-8">
          {VARIANTS.map((v) => (
            <div key={v} data-case={`static-${v}`}>
              <Toast variant={v} title="Statement downloaded" description="Sent to mukamana@example.rw as well." onDismiss={() => {}} />
            </div>
          ))}
          <div data-case="static-title-only">
            <Toast variant="success" title="Member number copied" />
          </div>
          <div data-case="static-action">
            <Toast
              title="Dependant removed"
              onDismiss={() => {}}
              action={
                <Button variant="link" size="sm">
                  Undo
                </Button>
              }
            />
          </div>
          <div data-case="static-long-fr" lang="fr">
            <Toast variant="success" title="Coordonnées bancaires enregistrées avec succès" description="Les pensions seront versées sur le compte se terminant par 4821." onDismiss={() => {}} text={{ dismiss: "Fermer", success: "Succès" }} />
          </div>
        </section>
        <Triggers />
      </main>
    </ToastProvider>
  );
}
