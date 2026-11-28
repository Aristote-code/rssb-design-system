"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

const START = ["Uwase Aline", "Ishimwe Kevin", "Mugisha Eric"];

function Dependants() {
  const { toast } = useToast();
  const [people, setPeople] = React.useState(START);
  return (
    <ul className="grid">
      {people.map((name) => (
        <li key={name} className="flex items-center justify-between gap-12 border-b border-default py-8 text-content-regular text-primary">
          {name}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPeople((list) => list.filter((p) => p !== name));
              toast({
                title: `${name} removed`,
                action: { label: "Undo", onClick: () => setPeople((list) => START.filter((p) => list.includes(p) || p === name)) },
              });
            }}
          >
            Remove
          </Button>
        </li>
      ))}
    </ul>
  );
}

export function RemoveWithUndo() {
  return (
    <ToastProvider>
      <Dependants />
    </ToastProvider>
  );
}
