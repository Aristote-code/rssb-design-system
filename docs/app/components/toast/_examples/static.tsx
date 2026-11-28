"use client";

import { Toast } from "@/registry/ui/toast";

export function AllVariants() {
  return (
    <ol className="grid gap-8">
      <li>
        <Toast title="Export started" onDismiss={() => {}} />
      </li>
      <li>
        <Toast variant="success" title="Statement downloaded" onDismiss={() => {}} />
      </li>
      <li>
        <Toast variant="warning" title="Phone number not verified" onDismiss={() => {}} />
      </li>
      <li>
        <Toast variant="error" title="Download failed" onDismiss={() => {}} />
      </li>
    </ol>
  );
}
